"""
Django REST Framework Views and ViewSets
"""
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.db import connection
from django.db.models import Q, Count, Prefetch
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .models import User, Project, TeamMember, Task, ProjectAssignment, TaskDetailView
from .serializers import (
    UserSerializer, ProjectSerializer, ProjectListSerializer, ProjectDetailSerializer,
    TeamMemberSerializer, TeamMemberListSerializer, TaskSerializer, TaskListSerializer,
    ProjectAssignmentSerializer, TaskDetailViewSerializer, ProjectTreeSerializer,
    TaskDependencySerializer
)


class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet for User model
    Endpoints:
    - GET /api/users/ - List all users
    - POST /api/users/ - Create user
    - GET /api/users/{id}/ - Get user detail
    - PUT /api/users/{id}/ - Update user
    - DELETE /api/users/{id}/ - Delete user
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['is_active', 'sso_provider']
    search_fields = ['email', 'full_name']
    ordering_fields = ['created_at', 'email', 'full_name']
    ordering = ['-created_at']


class ProjectViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Project model
    Endpoints:
    - GET /api/projects/ - List all projects
    - POST /api/projects/ - Create project
    - GET /api/projects/{id}/ - Get project detail
    - PUT /api/projects/{id}/ - Update project
    - PATCH /api/projects/{id}/ - Partial update project
    - DELETE /api/projects/{id}/ - Delete project
    - GET /api/projects/tree/ - Get project hierarchy tree
    """
    queryset = Project.objects.select_related('parent_project').prefetch_related('child_projects')
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'priority', 'is_active', 'parent_project']
    search_fields = ['project_code', 'project_name', 'description', 'client_name']
    ordering_fields = ['created_at', 'start_date', 'end_date', 'priority', 'project_name']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'list':
            return ProjectListSerializer
        elif self.action == 'retrieve':
            return ProjectDetailSerializer
        return ProjectSerializer
    
    def get_queryset(self):
        """Optimize queryset based on action"""
        queryset = super().get_queryset()
        
        if self.action == 'retrieve':
            # Include related data for detail view
            queryset = queryset.prefetch_related(
                'assignments__team_member',
                'tasks__assigned_to'
            )
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def tree(self, request):
        """
        Get project hierarchy as tree structure
        GET /api/projects/tree/
        """
        # Get only root projects (no parent)
        root_projects = Project.objects.filter(
            parent_project__isnull=True,
            is_active=True
        ).prefetch_related('child_projects')
        
        serializer = ProjectTreeSerializer(root_projects, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def assignments(self, request, pk=None):
        """
        Get all team assignments for a project
        GET /api/projects/{id}/assignments/
        """
        project = self.get_object()
        assignments = project.assignments.select_related('team_member').filter(is_active=True)
        serializer = ProjectAssignmentSerializer(assignments, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def tasks(self, request, pk=None):
        """
        Get all tasks for a project
        GET /api/projects/{id}/tasks/
        """
        project = self.get_object()
        tasks = project.tasks.select_related('assigned_to').all()
        serializer = TaskListSerializer(tasks, many=True)
        return Response(serializer.data)


class TeamMemberViewSet(viewsets.ModelViewSet):
    """
    ViewSet for TeamMember model
    Endpoints:
    - GET /api/team-members/ - List all team members
    - POST /api/team-members/ - Create team member
    - GET /api/team-members/{id}/ - Get team member detail
    - PUT /api/team-members/{id}/ - Update team member
    - PATCH /api/team-members/{id}/ - Partial update team member
    - DELETE /api/team-members/{id}/ - Delete team member
    """
    queryset = TeamMember.objects.all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['is_active', 'department', 'designation']
    search_fields = ['employee_code', 'first_name', 'last_name', 'email', 'skills']
    ordering_fields = ['created_at', 'first_name', 'last_name', 'designation', 'date_of_joining']
    ordering = ['first_name', 'last_name']
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'list':
            return TeamMemberListSerializer
        return TeamMemberSerializer
    
    @action(detail=True, methods=['get'])
    def assignments(self, request, pk=None):
        """
        Get all project assignments for a team member
        GET /api/team-members/{id}/assignments/
        """
        team_member = self.get_object()
        assignments = team_member.project_assignments.select_related('project').filter(is_active=True)
        serializer = ProjectAssignmentSerializer(assignments, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def tasks(self, request, pk=None):
        """
        Get all assigned tasks for a team member
        GET /api/team-members/{id}/tasks/
        """
        team_member = self.get_object()
        tasks = team_member.assigned_tasks.select_related('project').all()
        serializer = TaskListSerializer(tasks, many=True)
        return Response(serializer.data)


class TaskViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Task model
    Endpoints:
    - GET /api/tasks/ - List all tasks
    - POST /api/tasks/ - Create task
    - GET /api/tasks/{id}/ - Get task detail
    - PUT /api/tasks/{id}/ - Update task
    - PATCH /api/tasks/{id}/ - Partial update task
    - DELETE /api/tasks/{id}/ - Delete task
    - GET /api/tasks/dependencies/ - Get task dependency graph
    """
    queryset = Task.objects.select_related('project', 'assigned_to', 'parent_task')
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'priority', 'project', 'assigned_to', 'parent_task']
    search_fields = ['task_code', 'task_name', 'description']
    ordering_fields = ['created_at', 'start_date', 'due_date', 'priority', 'status']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        """Return appropriate serializer based on action"""
        if self.action == 'list':
            return TaskListSerializer
        return TaskSerializer
    
    def get_queryset(self):
        """Optimize queryset with filters"""
        queryset = super().get_queryset()
        
        # Filter by overdue status if requested
        is_overdue = self.request.query_params.get('is_overdue', None)
        if is_overdue == 'true':
            from django.utils import timezone
            queryset = queryset.filter(
                due_date__lt=timezone.now().date()
            ).exclude(status='Completed')
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def dependencies(self, request):
        """
        Get task dependencies for visualization
        GET /api/tasks/dependencies/
        """
        project_id = request.query_params.get('project', None)
        
        queryset = Task.objects.select_related('parent_task').prefetch_related('subtasks')
        
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        
        serializer = TaskDependencySerializer(queryset, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """
        Mark task as completed
        POST /api/tasks/{id}/complete/
        """
        from django.utils import timezone
        
        task = self.get_object()
        task.status = 'Completed'
        task.completion_date = timezone.now().date()
        task.save()
        
        serializer = self.get_serializer(task)
        return Response(serializer.data)


class ProjectAssignmentViewSet(viewsets.ModelViewSet):
    """
    ViewSet for ProjectAssignment model
    Endpoints:
    - GET /api/assignments/ - List all assignments
    - POST /api/assignments/ - Create assignment
    - GET /api/assignments/{id}/ - Get assignment detail
    - PUT /api/assignments/{id}/ - Update assignment
    - PATCH /api/assignments/{id}/ - Partial update assignment
    - DELETE /api/assignments/{id}/ - Delete assignment
    """
    queryset = ProjectAssignment.objects.select_related('project', 'team_member')
    serializer_class = ProjectAssignmentSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['project', 'team_member', 'is_active', 'role']
    search_fields = ['role', 'team_member__first_name', 'team_member__last_name', 'project__project_name']
    ordering_fields = ['assigned_date', 'allocation_percentage']
    ordering = ['-assigned_date']


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def task_details_view(request):
    """
    Query vw_task_details database view using raw SQL
    GET /api/task-details/
    
    Query Parameters:
    - project_id: Filter by project
    - status: Filter by task status
    - priority: Filter by task priority
    - assignee_id: Filter by assignee
    - is_overdue: Filter overdue tasks (Yes/No/Overdue)
    - search: Search in task name or description
    - limit: Number of records (default: 100)
    - offset: Starting record (default: 0)
    """
    # Get query parameters
    project_id = request.query_params.get('project_id', None)
    status = request.query_params.get('status', None)
    priority = request.query_params.get('priority', None)
    assignee_id = request.query_params.get('assignee_id', None)
    is_overdue = request.query_params.get('is_overdue', None)
    search = request.query_params.get('search', None)
    limit = int(request.query_params.get('limit', 100))
    offset = int(request.query_params.get('offset', 0))
    
    # Build WHERE clauses
    where_clauses = []
    params = []
    
    if project_id:
        where_clauses.append("project_id = %s")
        params.append(project_id)
    
    if status:
        where_clauses.append("task_status = %s")
        params.append(status)
    
    if priority:
        where_clauses.append("task_priority = %s")
        params.append(priority)
    
    if assignee_id:
        where_clauses.append("assignee_id = %s")
        params.append(assignee_id)
    
    if is_overdue:
        where_clauses.append("is_overdue = %s")
        params.append(is_overdue)
    
    if search:
        where_clauses.append("(task_name LIKE %s OR task_description LIKE %s)")
        search_param = f"%{search}%"
        params.extend([search_param, search_param])
    
    # Build SQL query
    where_sql = " AND ".join(where_clauses) if where_clauses else "1=1"
    
    sql = f"""
        SELECT * FROM vw_task_details
        WHERE {where_sql}
        ORDER BY task_due_date ASC, task_priority DESC
        LIMIT %s OFFSET %s
    """
    
    params.extend([limit, offset])
    
    # Count query for pagination
    count_sql = f"""
        SELECT COUNT(*) as total FROM vw_task_details
        WHERE {where_sql}
    """
    
    # Execute queries
    with connection.cursor() as cursor:
        # Get count
        cursor.execute(count_sql, params[:-2])  # Exclude limit and offset
        total_count = cursor.fetchone()[0]
        
        # Get data
        cursor.execute(sql, params)
        columns = [col[0] for col in cursor.description]
        results = [dict(zip(columns, row)) for row in cursor.fetchall()]
    
    # Return paginated response
    return Response({
        'count': total_count,
        'next': offset + limit < total_count,
        'previous': offset > 0,
        'results': results
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """
    Get dashboard statistics
    GET /api/dashboard/stats/
    """
    from django.db.models import Count, Sum, Q
    from django.utils import timezone
    
    # Project stats
    project_stats = Project.objects.filter(is_active=True).aggregate(
        total=Count('id'),
        active=Count('id', filter=Q(status='Active')),
        completed=Count('id', filter=Q(status='Completed')),
        planning=Count('id', filter=Q(status='Planning'))
    )
    
    # Task stats
    task_stats = Task.objects.aggregate(
        total=Count('id'),
        todo=Count('id', filter=Q(status='To Do')),
        in_progress=Count('id', filter=Q(status='In Progress')),
        completed=Count('id', filter=Q(status='Completed')),
        blocked=Count('id', filter=Q(status='Blocked')),
        overdue=Count('id', filter=Q(
            due_date__lt=timezone.now().date(),
            status__in=['To Do', 'In Progress', 'In Review', 'Blocked']
        ))
    )
    
    # Team stats
    team_stats = TeamMember.objects.filter(is_active=True).aggregate(
        total=Count('id'),
        assigned=Count('id', filter=Q(project_assignments__is_active=True))
    )
    
    # Budget stats
    budget_stats = Project.objects.filter(is_active=True).aggregate(
        total_budget=Sum('budget')
    )
    
    return Response({
        'projects': project_stats,
        'tasks': task_stats,
        'team': team_stats,
        'budget': budget_stats
    })
