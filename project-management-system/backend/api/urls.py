"""
API URL Configuration
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    UserViewSet, ProjectViewSet, TeamMemberViewSet, TaskViewSet,
    ProjectAssignmentViewSet, task_details_view, dashboard_stats
)
from .auth_views import GoogleLoginView, RefreshTokenView, CurrentUserView

# Create router for ViewSets
router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'projects', ProjectViewSet, basename='project')
router.register(r'team-members', TeamMemberViewSet, basename='team-member')
router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'assignments', ProjectAssignmentViewSet, basename='assignment')

urlpatterns = [
    # ViewSet routes
    path('', include(router.urls)),
    
    # Custom endpoints
    path('task-details/', task_details_view, name='task-details'),
    path('dashboard/stats/', dashboard_stats, name='dashboard-stats'),
    
    # Authentication endpoints
    path('auth/google/', GoogleLoginView.as_view(), name='google-login'),
    path('auth/token/refresh/', RefreshTokenView.as_view(), name='token-refresh'),
    path('auth/user/', CurrentUserView.as_view(), name='current-user'),
]
