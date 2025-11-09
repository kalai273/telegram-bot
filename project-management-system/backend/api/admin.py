"""
Django Admin Configuration
"""
from django.contrib import admin
from .models import User, Project, TeamMember, Task, ProjectAssignment


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['id', 'email', 'full_name', 'sso_provider', 'is_active', 'last_login']
    list_filter = ['sso_provider', 'is_active']
    search_fields = ['email', 'full_name']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['-created_at']


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['id', 'project_code', 'project_name', 'status', 'priority', 'start_date', 'end_date', 'is_active']
    list_filter = ['status', 'priority', 'is_active']
    search_fields = ['project_code', 'project_name', 'client_name']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['-created_at']
    raw_id_fields = ['parent_project']


@admin.register(TeamMember)
class TeamMemberAdmin(admin.ModelAdmin):
    list_display = ['id', 'employee_code', 'full_name', 'email', 'designation', 'department', 'is_active']
    list_filter = ['department', 'designation', 'is_active']
    search_fields = ['employee_code', 'first_name', 'last_name', 'email']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['first_name', 'last_name']


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ['id', 'task_code', 'task_name', 'project', 'assigned_to', 'status', 'priority', 'due_date']
    list_filter = ['status', 'priority']
    search_fields = ['task_code', 'task_name']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['-created_at']
    raw_id_fields = ['project', 'assigned_to', 'parent_task']


@admin.register(ProjectAssignment)
class ProjectAssignmentAdmin(admin.ModelAdmin):
    list_display = ['id', 'project', 'team_member', 'role', 'assigned_date', 'allocation_percentage', 'is_active']
    list_filter = ['is_active', 'role']
    search_fields = ['team_member__first_name', 'team_member__last_name', 'project__project_name']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['-assigned_date']
    raw_id_fields = ['project', 'team_member']
