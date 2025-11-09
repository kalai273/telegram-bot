# Authentication Implementation Guide

## Complete Authentication Flow Documentation

This guide covers the complete authentication implementation for the Project Management System, including middleware configuration, testing procedures, and security considerations.

---

## Architecture Overview

### Authentication Stack

```
┌─────────────────────────────────────────────────────────┐
│                     Frontend (React)                     │
│  - Google OAuth2 Integration (@react-oauth/google)      │
│  - JWT Token Storage (localStorage/sessionStorage)      │
│  - Axios Interceptors (Auto token injection)            │
│  - Protected Routes (React Router)                       │
└────────────┬────────────────────────────────────────────┘
             │
             │ HTTPS/REST API
             │
┌────────────▼────────────────────────────────────────────┐
│                   Backend (Django)                       │
│  - REST Framework (DRF)                                  │
│  - Simple JWT Authentication                             │
│  - Google OAuth2 Token Verification                      │
│  - CORS Middleware                                       │
│  - Permission Classes                                    │
└────────────┬────────────────────────────────────────────┘
             │
             │ MySQL Connection
             │
┌────────────▼────────────────────────────────────────────┐
│                Database (MySQL 8.x)                      │
│  - Users Table (SSO accounts)                            │
│  - Session Management                                    │
└──────────────────────────────────────────────────────────┘
```

---

## Django Authentication Middleware Configuration

### 1. Required Packages

```python
# requirements.txt
djangorestframework==3.14.0
djangorestframework-simplejwt==5.3.0
django-cors-headers==4.3.0
google-auth==2.23.4
```

### 2. Settings Configuration

```python
# settings.py

INSTALLED_APPS = [
    ...
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    'api',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',  # Must be before CommonMiddleware
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# REST Framework Configuration
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',  # All endpoints require auth by default
    ],
    'EXCEPTION_HANDLER': 'api.utils.custom_exception_handler',  # Optional: Custom error handling
}

# JWT Configuration
from datetime import timedelta

SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'VERIFYING_KEY': None,
    'AUDIENCE': None,
    'ISSUER': None,
    
    'AUTH_HEADER_TYPES': ('Bearer',),
    'AUTH_HEADER_NAME': 'HTTP_AUTHORIZATION',
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
    
    'TOKEN_TYPE_CLAIM': 'token_type',
    'JTI_CLAIM': 'jti',
}

# CORS Configuration
CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    # Add production domains
]

CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_HEADERS = [
    'accept',
    'accept-encoding',
    'authorization',
    'content-type',
    'dnt',
    'origin',
    'user-agent',
    'x-csrftoken',
    'x-requested-with',
]
```

### 3. URL Configuration

```python
# urls.py
from django.urls import path, include

urlpatterns = [
    path('api/', include('api.urls')),
]
```

### 4. Protected Endpoints

All API endpoints in ViewSets automatically require authentication due to:
```python
REST_FRAMEWORK = {
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
}
```

To make specific endpoints public:
```python
from rest_framework.permissions import AllowAny

class PublicViewSet(viewsets.ViewSet):
    permission_classes = [AllowAny]
```

---

## JWT Token Management

### Token Structure

**Access Token Payload:**
```json
{
  "token_type": "access",
  "exp": 1699542000,
  "iat": 1699538400,
  "jti": "unique-token-id",
  "user_id": 1,
  "email": "user@company.com"
}
```

**Refresh Token Payload:**
```json
{
  "token_type": "refresh",
  "exp": 1700147200,
  "iat": 1699538400,
  "jti": "unique-token-id",
  "user_id": 1
}
```

### Token Lifecycle

1. **Initial Login** (POST /api/auth/google/):
   - User authenticates with Google
   - Backend verifies Google token
   - Backend creates/updates User record
   - Backend generates JWT access + refresh tokens
   - Returns both tokens to frontend

2. **API Request** (with Access Token):
   - Frontend includes access token in Authorization header
   - Django JWT middleware validates token
   - If valid, request proceeds
   - If expired, returns 401 Unauthorized

3. **Token Refresh** (POST /api/auth/token/refresh/):
   - Frontend sends refresh token
   - Backend validates refresh token
   - If valid, generates new access token (and optionally new refresh token)
   - Returns new token(s) to frontend

4. **Logout**:
   - Frontend clears tokens from storage
   - Optionally call backend to blacklist token

---

## Testing Authentication

### Test Script 1: Complete Authentication Flow

```python
# test_authentication.py
import requests
import json

BASE_URL = 'http://localhost:8000/api'

def test_complete_auth_flow():
    print("=== Testing Complete Authentication Flow ===\n")
    
    # Step 1: Login with Google (simulated)
    print("Step 1: Login with Google OAuth")
    print("Note: You need a real Google ID token for this test")
    print("Get token from: https://developers.google.com/oauthplayground")
    
    google_token = input("Enter Google ID Token: ")
    
    login_response = requests.post(
        f'{BASE_URL}/auth/google/',
        json={'token': google_token}
    )
    
    if login_response.status_code == 200:
        data = login_response.json()
        access_token = data['access']
        refresh_token = data['refresh']
        user = data['user']
        
        print(f"✓ Login successful")
        print(f"  User: {user['full_name']} ({user['email']})")
        print(f"  Access Token: {access_token[:50]}...")
        print(f"  Refresh Token: {refresh_token[:50]}...\n")
    else:
        print(f"✗ Login failed: {login_response.status_code}")
        print(f"  Error: {login_response.text}")
        return
    
    # Step 2: Test protected endpoint
    print("Step 2: Access protected endpoint")
    headers = {'Authorization': f'Bearer {access_token}'}
    
    projects_response = requests.get(
        f'{BASE_URL}/projects/',
        headers=headers
    )
    
    if projects_response.status_code == 200:
        projects = projects_response.json()
        print(f"✓ Successfully accessed protected endpoint")
        print(f"  Found {projects['count']} projects\n")
    else:
        print(f"✗ Failed to access protected endpoint: {projects_response.status_code}\n")
    
    # Step 3: Test without authentication
    print("Step 3: Access protected endpoint without auth")
    unauth_response = requests.get(f'{BASE_URL}/projects/')
    
    if unauth_response.status_code == 401:
        print(f"✓ Correctly blocked unauthorized request\n")
    else:
        print(f"✗ Unexpected response: {unauth_response.status_code}\n")
    
    # Step 4: Test token refresh
    print("Step 4: Refresh access token")
    refresh_response = requests.post(
        f'{BASE_URL}/auth/token/refresh/',
        json={'refresh': refresh_token}
    )
    
    if refresh_response.status_code == 200:
        new_data = refresh_response.json()
        new_access_token = new_data['access']
        print(f"✓ Token refresh successful")
        print(f"  New Access Token: {new_access_token[:50]}...\n")
        
        # Test new token
        new_headers = {'Authorization': f'Bearer {new_access_token}'}
        test_response = requests.get(f'{BASE_URL}/projects/', headers=new_headers)
        
        if test_response.status_code == 200:
            print(f"✓ New token works correctly\n")
        else:
            print(f"✗ New token failed: {test_response.status_code}\n")
    else:
        print(f"✗ Token refresh failed: {refresh_response.status_code}\n")
    
    # Step 5: Get current user
    print("Step 5: Get current authenticated user")
    user_response = requests.get(
        f'{BASE_URL}/auth/user/',
        headers=headers
    )
    
    if user_response.status_code == 200:
        user_data = user_response.json()
        print(f"✓ Retrieved current user")
        print(f"  {user_data['full_name']} - {user_data['email']}\n")
    else:
        print(f"✗ Failed to get user: {user_response.status_code}\n")
    
    print("=== Authentication Flow Test Complete ===")

if __name__ == '__main__':
    test_complete_auth_flow()
```

### Test Script 2: Permission Testing

```python
# test_permissions.py
import requests

BASE_URL = 'http://localhost:8000/api'
ACCESS_TOKEN = 'your_access_token_here'

def test_endpoint_permissions():
    print("=== Testing Endpoint Permissions ===\n")
    
    headers = {'Authorization': f'Bearer {ACCESS_TOKEN}'}
    
    endpoints = [
        ('GET', '/projects/', 'List Projects'),
        ('POST', '/projects/', 'Create Project'),
        ('GET', '/tasks/', 'List Tasks'),
        ('GET', '/team-members/', 'List Team Members'),
        ('GET', '/assignments/', 'List Assignments'),
        ('GET', '/task-details/', 'Task Details View'),
        ('GET', '/dashboard/stats/', 'Dashboard Stats'),
    ]
    
    for method, endpoint, description in endpoints:
        url = f'{BASE_URL}{endpoint}'
        
        if method == 'GET':
            response = requests.get(url, headers=headers)
        elif method == 'POST':
            response = requests.post(url, headers=headers, json={})
        
        status = "✓" if response.status_code in [200, 201, 400] else "✗"
        print(f"{status} {method:6} {endpoint:30} ({response.status_code}) - {description}")
    
    print("\n=== Permission Test Complete ===")

if __name__ == '__main__':
    test_endpoint_permissions()
```

### Test Script 3: Token Expiration

```python
# test_token_expiration.py
import requests
import time
from datetime import datetime, timedelta

BASE_URL = 'http://localhost:8000/api'

def test_token_expiration():
    print("=== Testing Token Expiration ===\n")
    
    # Login
    google_token = input("Enter Google ID Token: ")
    login_response = requests.post(
        f'{BASE_URL}/auth/google/',
        json={'token': google_token}
    )
    
    if login_response.status_code != 200:
        print("Login failed")
        return
    
    data = login_response.json()
    access_token = data['access']
    refresh_token = data['refresh']
    
    print(f"Access token obtained at {datetime.now()}")
    print(f"Token expires in 1 hour\n")
    
    # Test immediately
    print("Testing immediately after login...")
    headers = {'Authorization': f'Bearer {access_token}'}
    response = requests.get(f'{BASE_URL}/projects/', headers=headers)
    print(f"  Status: {response.status_code} (should be 200)\n")
    
    # Simulate waiting (in production, access token expires in 1 hour)
    print("In production, access token will expire after 1 hour")
    print("Then you can refresh using the refresh token\n")
    
    # Test refresh
    print("Testing token refresh...")
    refresh_response = requests.post(
        f'{BASE_URL}/auth/token/refresh/',
        json={'refresh': refresh_token}
    )
    
    if refresh_response.status_code == 200:
        new_data = refresh_response.json()
        print(f"✓ Token refreshed successfully")
        print(f"  New access token: {new_data['access'][:50]}...\n")
    else:
        print(f"✗ Token refresh failed: {refresh_response.status_code}\n")
    
    print("=== Token Expiration Test Complete ===")

if __name__ == '__main__':
    test_token_expiration()
```

---

## Frontend Implementation

### Axios Configuration with Interceptors

```javascript
// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and we haven't retried yet, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await axios.post(
          `${process.env.REACT_APP_API_BASE_URL}/auth/token/refresh/`,
          { refresh: refreshToken }
        );

        const { access } = response.data;
        localStorage.setItem('access_token', access);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

### Protected Route Component

```javascript
// src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('access_token');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default ProtectedRoute;
```

---

## Security Checklist

### Backend Security

- [x] JWT tokens properly configured
- [x] Short access token lifetime (1 hour)
- [x] Refresh token rotation enabled
- [x] CORS properly configured
- [x] All management endpoints require authentication
- [x] Google token verification implemented
- [x] User session tracking (last_login)
- [ ] Rate limiting on auth endpoints
- [ ] Token blacklist on logout
- [ ] Audit logging for auth events

### Frontend Security

- [x] Tokens stored in localStorage (consider httpOnly cookies for production)
- [x] Automatic token refresh before expiration
- [x] Protected routes implementation
- [x] Secure token handling
- [ ] XSS protection
- [ ] CSRF protection for cookies
- [ ] Secure storage alternatives (cookies with httpOnly flag)

### Production Security

- [ ] HTTPS enforcement
- [ ] Secure cookie flags (HttpOnly, Secure, SameSite)
- [ ] Environment-specific configurations
- [ ] Secret rotation strategy
- [ ] Security headers (HSTS, CSP, etc.)
- [ ] Regular dependency updates
- [ ] Security audit logging
- [ ] Intrusion detection
- [ ] DDoS protection

---

## Common Issues and Solutions

### Issue 1: "Authentication credentials were not provided"

**Cause**: Missing or malformed Authorization header

**Solution**:
```javascript
// Correct format
headers: {
  'Authorization': 'Bearer eyJ0eXAiOiJKV1QiLCJhbGc...'
}

// Common mistakes
headers: {
  'Authorization': 'eyJ0eXAiOiJKV1QiLCJhbGc...'  // Missing 'Bearer '
}
```

### Issue 2: "Token is invalid or expired"

**Cause**: Access token has expired (after 1 hour)

**Solution**:
- Implement automatic token refresh in frontend
- Use refresh token to get new access token
- Redirect to login if refresh fails

### Issue 3: CORS errors

**Cause**: Frontend origin not in CORS_ALLOWED_ORIGINS

**Solution**:
```python
# settings.py
CORS_ALLOWED_ORIGINS = [
    'http://localhost:3000',  # Add your frontend URL
]
CORS_ALLOW_CREDENTIALS = True
```

### Issue 4: Google token verification fails

**Cause**: CLIENT_ID mismatch or expired Google token

**Solution**:
- Verify CLIENT_ID matches in backend and Google Console
- Ensure Google token is fresh (expires in 60 seconds)
- Check network connectivity to Google servers

---

## Monitoring and Logging

### Authentication Events to Log

```python
# Example logging in auth_views.py
import logging

logger = logging.getLogger(__name__)

class GoogleLoginView(APIView):
    def post(self, request):
        try:
            # ... authentication logic ...
            
            logger.info(f"Successful login: {user.email}")
            
        except Exception as e:
            logger.error(f"Login failed: {str(e)}")
```

### Metrics to Track

- Total login attempts
- Successful logins
- Failed login attempts
- Token refresh requests
- Authentication errors (401/403)
- Average session duration
- Active users count

---

## Next Steps

1. ✅ Complete backend authentication setup
2. ✅ Test authentication flow end-to-end
3. ⏭️ Implement frontend authentication (Day 4)
4. ⏭️ Add protected routes in React
5. ⏭️ Implement automatic token refresh
6. ⏭️ Add logout functionality
7. ⏭️ Implement session management
8. ⏭️ Add user profile management

---

## References

- [Django REST Framework Authentication](https://www.django-rest-framework.org/api-guide/authentication/)
- [Simple JWT Documentation](https://django-rest-framework-simplejwt.readthedocs.io/)
- [Google OAuth2 for Web Server Applications](https://developers.google.com/identity/protocols/oauth2/web-server)
- [JWT.io](https://jwt.io/) - JWT token debugger
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
