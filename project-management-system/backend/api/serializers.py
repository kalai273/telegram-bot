"""
Django REST Framework Serializers
"""
from rest_framework import serializers
from .models import User, Project, TeamMember, Task, ProjectAssignment, TaskDetailView


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'full_name', 'sso_provider', 'sso_id',
            'profile_picture', 'last_login', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class TeamMemberListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for TeamMember listings"""
    full_name = serializers.ReadOnlyField()
    active_projects_count = serializers.ReadOnlyField()
    
    class Meta:
        model = TeamMember
        fields = [
            'id', 'employee_code', 'first_name', 'last_name', 'full_name',
            'email', 'designation', 'department', 'is_active',
            'active_projects_count'
        ]


class TeamMemberSerializer(serializers.ModelSerializer):
    """Full serializer for TeamMember model"""
    full_name = serializers.ReadOnlyField()
    active_projects_count = serializers.ReadOnlyField()
    
    class Meta:
        model = TeamMember
        fields = [
            'id', 'employee_code', 'first_name', 'last_name', 'full_name',
            'email', 'phone', 'designation', 'department', 'skills',
            'date_of_joining', 'is_active', 'active_projects_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ProjectListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for Project listings"""
    task_count = serializers.ReadOnlyField()
    has_children = serializers.ReadOnlyField()
    parent_project_code = serializers.CharField(source='parent_project.project_code', read_only=True)
    
    class Meta:
        model = Project
        fields = [
            'id', 'project_code', 'project_name', 'status', 'priority',
            'start_date', 'end_date', 'client_name', 'parent_project',
            'parent_project_code', 'task_count', 'has_children', 'is_active'
        ]


class ProjectSerializer(serializers.ModelSerializer):
    """Full serializer for Project model"""
    task_count = serializers.ReadOnlyField()
    has_children = serializers.ReadOnlyField()
    parent_project_name = serializers.CharField(source='parent_project.project_name', read_only=True)
    child_projects = ProjectListSerializer(many=True, read_only=True)
    
    class Meta:
        model = Project
        fields = [
            'id', 'project_code', 'project_name', 'description',
            'start_date', 'end_date', 'status', 'priority', 'budget',
            'client_name', 'parent_project', 'parent_project_name',
            'task_count', 'has_children', 'child_projects',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def validate(self, data):
        """Validate project data"""
        # Prevent circular parent reference
        if 'parent_project' in data and data['parent_project']:
            instance = self.instance
            parent = data['parent_project']
            
            if instance and instance.id == parent.id:
                raise serializers.ValidationError({
                    'parent_project': 'A project cannot be its own parent.'
                })
            
            # Check for circular reference up the tree
            current_parent = parent
            while current_parent:
                if instance and current_parent.id == instance.id:
                    raise serializers.ValidationError({
                        'parent_project': 'Circular reference detected in project hierarchy.'
                    })
                current_parent = current_parent.parent_project
        
        # Validate dates
        if 'start_date' in data and 'end_date' in data:
            if data['start_date'] and data['end_date']:
                if data['end_date'] < data['start_date']:
                    raise serializers.ValidationError({
                        'end_date': 'End date must be after start date.'
                    })
        
        return data


class TaskListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for Task listings"""
    project_name = serializers.CharField(source='project.project_name', read_only=True)
    project_code = serializers.CharField(source='project.project_code', read_only=True)
    assignee_name = serializers.CharField(source='assigned_to.full_name', read_only=True)
    is_overdue = serializers.ReadOnlyField()
    
    class Meta:
        model = Task
        fields = [
            'id', 'task_code', 'task_name', 'project', 'project_code',
            'project_name', 'assigned_to', 'assignee_name', 'priority',
            'status', 'start_date', 'due_date', 'is_overdue'
        ]


class TaskSerializer(serializers.ModelSerializer):
    """Full serializer for Task model"""
    project_name = serializers.CharField(source='project.project_name', read_only=True)
    assignee_name = serializers.CharField(source='assigned_to.full_name', read_only=True)
    parent_task_name = serializers.CharField(source='parent_task.task_name', read_only=True)
    is_overdue = serializers.ReadOnlyField()
    has_subtasks = serializers.ReadOnlyField()
    subtasks = TaskListSerializer(many=True, read_only=True)
    
    class Meta:
        model = Task
        fields = [
            'id', 'task_code', 'task_name', 'description', 'project',
            'project_name', 'assigned_to', 'assignee_name', 'parent_task',
            'parent_task_name', 'priority', 'status', 'start_date', 'due_date',
            'completion_date', 'estimated_hours', 'actual_hours',
            'is_overdue', 'has_subtasks', 'subtasks',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def validate(self, data):
        """Validate task data"""
        # Prevent self-referencing parent task
        if 'parent_task' in data and data['parent_task']:
            instance = self.instance
            parent = data['parent_task']
            
            if instance and instance.id == parent.id:
                raise serializers.ValidationError({
                    'parent_task': 'A task cannot be its own parent.'
                })
            
            # Check for circular reference
            current_parent = parent
            while current_parent:
                if instance and current_parent.id == instance.id:
                    raise serializers.ValidationError({
                        'parent_task': 'Circular reference detected in task hierarchy.'
                    })
                current_parent = current_parent.parent_task
        
        # Validate dates
        if 'start_date' in data and 'due_date' in data:
            if data['start_date'] and data['due_date']:
                if data['due_date'] < data['start_date']:
                    raise serializers.ValidationError({
                        'due_date': 'Due date must be after start date.'
                    })
        
        # Validate hours
        if 'estimated_hours' in data and data['estimated_hours']:
            if data['estimated_hours'] < 0:
                raise serializers.ValidationError({
                    'estimated_hours': 'Estimated hours cannot be negative.'
                })
        
        if 'actual_hours' in data and data['actual_hours']:
            if data['actual_hours'] < 0:
                raise serializers.ValidationError({
                    'actual_hours': 'Actual hours cannot be negative.'
                })
        
        return data


class ProjectAssignmentSerializer(serializers.ModelSerializer):
    """Serializer for ProjectAssignment model"""
    project_code = serializers.CharField(source='project.project_code', read_only=True)
    project_name = serializers.CharField(source='project.project_name', read_only=True)
    team_member_name = serializers.CharField(source='team_member.full_name', read_only=True)
    team_member_code = serializers.CharField(source='team_member.employee_code', read_only=True)
    team_member_designation = serializers.CharField(source='team_member.designation', read_only=True)
    
    class Meta:
        model = ProjectAssignment
        fields = [
            'id', 'project', 'project_code', 'project_name',
            'team_member', 'team_member_code', 'team_member_name',
            'team_member_designation', 'role', 'assigned_date',
            'allocation_percentage', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def validate_allocation_percentage(self, value):
        """Validate allocation percentage"""
        if value < 0.01 or value > 100.00:
            raise serializers.ValidationError(
                'Allocation percentage must be between 0.01 and 100.00'
            )
        return value


class ProjectDetailSerializer(serializers.ModelSerializer):
    """Detailed project serializer with assignments and tasks"""
    task_count = serializers.ReadOnlyField()
    has_children = serializers.ReadOnlyField()
    parent_project_name = serializers.CharField(source='parent_project.project_name', read_only=True)
    child_projects = ProjectListSerializer(many=True, read_only=True)
    assignments = ProjectAssignmentSerializer(many=True, read_only=True)
    tasks = TaskListSerializer(many=True, read_only=True)
    
    class Meta:
        model = Project
        fields = [
            'id', 'project_code', 'project_name', 'description',
            'start_date', 'end_date', 'status', 'priority', 'budget',
            'client_name', 'parent_project', 'parent_project_name',
            'task_count', 'has_children', 'child_projects',
            'assignments', 'tasks', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class TaskDetailViewSerializer(serializers.ModelSerializer):
    """Serializer for TaskDetailView (database view)"""
    
    class Meta:
        model = TaskDetailView
        fields = [
            'task_id', 'task_code', 'task_name', 'task_description',
            'task_priority', 'task_status', 'task_start_date', 'task_due_date',
            'completion_date', 'estimated_hours', 'actual_hours',
            'parent_task_id', 'parent_task_code', 'parent_task_name',
            'project_id', 'project_code', 'project_name', 'project_status',
            'project_priority', 'client_name', 'assignee_id',
            'assignee_employee_code', 'assignee_full_name', 'assignee_email',
            'assignee_designation', 'assignee_department', 'is_overdue',
            'days_until_due', 'hours_variance_percentage', 'progress_percentage'
        ]


class ProjectTreeSerializer(serializers.ModelSerializer):
    """Recursive serializer for project hierarchy tree"""
    children = serializers.SerializerMethodField()
    task_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Project
        fields = [
            'id', 'project_code', 'project_name', 'status', 'priority',
            'start_date', 'end_date', 'task_count', 'children'
        ]
    
    def get_children(self, obj):
        """Recursively get child projects"""
        children = obj.child_projects.filter(is_active=True)
        return ProjectTreeSerializer(children, many=True).data


class TaskDependencySerializer(serializers.ModelSerializer):
    """Serializer for task dependency visualization"""
    dependencies = serializers.SerializerMethodField()
    dependents = serializers.SerializerMethodField()
    
    class Meta:
        model = Task
        fields = [
            'id', 'task_code', 'task_name', 'status', 'priority',
            'parent_task', 'dependencies', 'dependents'
        ]
    
    def get_dependencies(self, obj):
        """Get tasks this task depends on (parent task)"""
        if obj.parent_task:
            return {
                'id': obj.parent_task.id,
                'task_code': obj.parent_task.task_code,
                'task_name': obj.parent_task.task_name,
                'status': obj.parent_task.status
            }
        return None
    
    def get_dependents(self, obj):
        """Get tasks that depend on this task (subtasks)"""
        subtasks = obj.subtasks.all()
        return [{
            'id': task.id,
            'task_code': task.task_code,
            'task_name': task.task_name,
            'status': task.status
        } for task in subtasks]
