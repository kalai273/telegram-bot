"""
Django Models for Project Management System
Maps to MySQL database schema
"""
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class User(models.Model):
    """
    User model for SSO authentication
    """
    SSO_PROVIDERS = [
        ('google', 'Google'),
        ('microsoft', 'Microsoft'),
        ('github', 'GitHub'),
    ]
    
    email = models.EmailField(max_length=255, unique=True, db_index=True)
    full_name = models.CharField(max_length=255)
    sso_provider = models.CharField(max_length=50, choices=SSO_PROVIDERS, default='google')
    sso_id = models.CharField(max_length=255)
    profile_picture = models.URLField(max_length=500, null=True, blank=True)
    last_login = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'users'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['sso_provider', 'sso_id'], name='idx_sso_provider_id'),
        ]
    
    def __str__(self):
        return f"{self.full_name} ({self.email})"


class Project(models.Model):
    """
    Project model with hierarchical support
    """
    STATUS_CHOICES = [
        ('Planning', 'Planning'),
        ('Active', 'Active'),
        ('On Hold', 'On Hold'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ]
    
    PRIORITY_CHOICES = [
        ('Low', 'Low'),
        ('Medium', 'Medium'),
        ('High', 'High'),
        ('Critical', 'Critical'),
    ]
    
    project_code = models.CharField(max_length=50, unique=True, db_index=True)
    project_name = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    start_date = models.DateField(null=True, blank=True, db_index=True)
    end_date = models.DateField(null=True, blank=True, db_index=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Planning', db_index=True)
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='Medium', db_index=True)
    budget = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    client_name = models.CharField(max_length=255, null=True, blank=True)
    parent_project = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='child_projects',
        db_index=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True, db_index=True)
    
    class Meta:
        db_table = 'projects'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.project_code} - {self.project_name}"
    
    @property
    def has_children(self):
        """Check if project has child projects"""
        return self.child_projects.exists()
    
    @property
    def task_count(self):
        """Count of tasks in this project"""
        return self.tasks.count()


class TeamMember(models.Model):
    """
    Team Member/Employee model
    """
    employee_code = models.CharField(max_length=50, unique=True, db_index=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(max_length=255, unique=True, db_index=True)
    phone = models.CharField(max_length=20, null=True, blank=True)
    designation = models.CharField(max_length=100, db_index=True)
    department = models.CharField(max_length=100, db_index=True)
    skills = models.TextField(null=True, blank=True, help_text="Comma-separated skills")
    date_of_joining = models.DateField()
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'team_members'
        ordering = ['first_name', 'last_name']
    
    def __str__(self):
        return f"{self.employee_code} - {self.full_name}"
    
    @property
    def full_name(self):
        """Get full name of team member"""
        return f"{self.first_name} {self.last_name}"
    
    @property
    def active_projects_count(self):
        """Count of active project assignments"""
        return self.project_assignments.filter(is_active=True).count()


class Task(models.Model):
    """
    Task model with project linkage and hierarchy
    """
    PRIORITY_CHOICES = [
        ('Low', 'Low'),
        ('Medium', 'Medium'),
        ('High', 'High'),
        ('Critical', 'Critical'),
    ]
    
    STATUS_CHOICES = [
        ('To Do', 'To Do'),
        ('In Progress', 'In Progress'),
        ('In Review', 'In Review'),
        ('Completed', 'Completed'),
        ('Blocked', 'Blocked'),
    ]
    
    task_code = models.CharField(max_length=50, unique=True, db_index=True)
    task_name = models.CharField(max_length=255)
    description = models.TextField(null=True, blank=True)
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='tasks',
        db_index=True
    )
    assigned_to = models.ForeignKey(
        TeamMember,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_tasks',
        db_index=True
    )
    parent_task = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='subtasks',
        db_index=True
    )
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='Medium', db_index=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='To Do', db_index=True)
    start_date = models.DateField(null=True, blank=True, db_index=True)
    due_date = models.DateField(null=True, blank=True, db_index=True)
    completion_date = models.DateField(null=True, blank=True)
    estimated_hours = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    actual_hours = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'tasks'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.task_code} - {self.task_name}"
    
    @property
    def is_overdue(self):
        """Check if task is overdue"""
        from django.utils import timezone
        if self.due_date and self.status != 'Completed':
            return timezone.now().date() > self.due_date
        return False
    
    @property
    def has_subtasks(self):
        """Check if task has subtasks"""
        return self.subtasks.exists()


class ProjectAssignment(models.Model):
    """
    Junction model for Project-TeamMember many-to-many relationship
    """
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='assignments',
        db_index=True
    )
    team_member = models.ForeignKey(
        TeamMember,
        on_delete=models.CASCADE,
        related_name='project_assignments',
        db_index=True
    )
    role = models.CharField(max_length=100)
    assigned_date = models.DateField(db_index=True)
    allocation_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=100.00,
        validators=[MinValueValidator(0.01), MaxValueValidator(100.00)]
    )
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'project_assignments'
        ordering = ['-assigned_date']
        unique_together = [['project', 'team_member']]
    
    def __str__(self):
        return f"{self.team_member.full_name} - {self.project.project_code} ({self.role})"


class TaskDetailView(models.Model):
    """
    Read-only model representing vw_task_details database view
    Used for optimized task reporting queries
    """
    task_id = models.BigIntegerField(primary_key=True)
    task_code = models.CharField(max_length=50)
    task_name = models.CharField(max_length=255)
    task_description = models.TextField()
    task_priority = models.CharField(max_length=20)
    task_status = models.CharField(max_length=20)
    task_start_date = models.DateField()
    task_due_date = models.DateField()
    completion_date = models.DateField()
    estimated_hours = models.DecimalField(max_digits=8, decimal_places=2)
    actual_hours = models.DecimalField(max_digits=8, decimal_places=2)
    parent_task_id = models.BigIntegerField()
    parent_task_code = models.CharField(max_length=50)
    parent_task_name = models.CharField(max_length=255)
    project_id = models.BigIntegerField()
    project_code = models.CharField(max_length=50)
    project_name = models.CharField(max_length=255)
    project_status = models.CharField(max_length=20)
    project_priority = models.CharField(max_length=20)
    client_name = models.CharField(max_length=255)
    assignee_id = models.BigIntegerField()
    assignee_employee_code = models.CharField(max_length=50)
    assignee_full_name = models.CharField(max_length=255)
    assignee_email = models.EmailField()
    assignee_designation = models.CharField(max_length=100)
    assignee_department = models.CharField(max_length=100)
    is_overdue = models.CharField(max_length=10)
    days_until_due = models.IntegerField()
    hours_variance_percentage = models.DecimalField(max_digits=8, decimal_places=2)
    progress_percentage = models.IntegerField()
    
    class Meta:
        managed = False  # Django won't create/modify this table
        db_table = 'vw_task_details'
