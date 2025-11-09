"""
Authentication Views for Google OAuth2 SSO
"""
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from google.oauth2 import id_token
from google.auth.transport import requests
from django.conf import settings
from django.utils import timezone
from .models import User
from .serializers import UserSerializer


class GoogleLoginView(APIView):
    """
    Google OAuth2 Login
    POST /api/auth/google/
    
    Request Body:
    {
        "token": "google_id_token_from_frontend"
    }
    
    Response:
    {
        "access": "jwt_access_token",
        "refresh": "jwt_refresh_token",
        "user": {user_data}
    }
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        token = request.data.get('token')
        
        if not token:
            return Response(
                {'error': 'Token is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # Verify Google token
            idinfo = id_token.verify_oauth2_token(
                token,
                requests.Request(),
                settings.GOOGLE_OAUTH2_CLIENT_ID
            )
            
            # Extract user information
            email = idinfo.get('email')
            name = idinfo.get('name')
            picture = idinfo.get('picture')
            google_id = idinfo.get('sub')
            
            if not email:
                return Response(
                    {'error': 'Email not provided by Google'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Get or create user
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    'full_name': name or email.split('@')[0],
                    'sso_provider': 'google',
                    'sso_id': google_id,
                    'profile_picture': picture,
                    'is_active': True
                }
            )
            
            # Update user information if not created
            if not created:
                user.full_name = name or user.full_name
                user.sso_id = google_id
                user.profile_picture = picture or user.profile_picture
                user.last_login = timezone.now()
                user.save()
            else:
                user.last_login = timezone.now()
                user.save()
            
            # Generate JWT tokens
            refresh = RefreshToken()
            refresh['user_id'] = user.id
            refresh['email'] = user.email
            
            return Response({
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': UserSerializer(user).data
            }, status=status.HTTP_200_OK)
        
        except ValueError as e:
            # Invalid token
            return Response(
                {'error': f'Invalid token: {str(e)}'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        except Exception as e:
            return Response(
                {'error': f'Authentication failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class RefreshTokenView(APIView):
    """
    Refresh JWT Access Token
    POST /api/auth/token/refresh/
    
    Request Body:
    {
        "refresh": "jwt_refresh_token"
    }
    
    Response:
    {
        "access": "new_jwt_access_token",
        "refresh": "new_jwt_refresh_token"  # if ROTATE_REFRESH_TOKENS is True
    }
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        refresh_token = request.data.get('refresh')
        
        if not refresh_token:
            return Response(
                {'error': 'Refresh token is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            refresh = RefreshToken(refresh_token)
            
            response_data = {
                'access': str(refresh.access_token)
            }
            
            # If token rotation is enabled, return new refresh token
            if settings.SIMPLE_JWT.get('ROTATE_REFRESH_TOKENS', False):
                refresh.set_jti()
                refresh.set_exp()
                response_data['refresh'] = str(refresh)
            
            return Response(response_data, status=status.HTTP_200_OK)
        
        except Exception as e:
            return Response(
                {'error': f'Token refresh failed: {str(e)}'},
                status=status.HTTP_401_UNAUTHORIZED
            )


class CurrentUserView(APIView):
    """
    Get current authenticated user
    GET /api/auth/user/
    
    Response:
    {
        "id": 1,
        "email": "user@example.com",
        "full_name": "User Name",
        ...
    }
    """
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        try:
            # Get user from JWT token
            user_id = request.user.id if hasattr(request.user, 'id') else None
            
            if not user_id:
                # Extract from JWT token manually
                from rest_framework_simplejwt.authentication import JWTAuthentication
                jwt_auth = JWTAuthentication()
                validated_token = jwt_auth.get_validated_token(
                    jwt_auth.get_raw_token(jwt_auth.get_header(request))
                )
                user_id = validated_token['user_id']
            
            user = User.objects.get(id=user_id)
            serializer = UserSerializer(user)
            return Response(serializer.data, status=status.HTTP_200_OK)
        
        except User.DoesNotExist:
            return Response(
                {'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': f'Failed to get user: {str(e)}'},
                status=status.HTTP_401_UNAUTHORIZED
            )
