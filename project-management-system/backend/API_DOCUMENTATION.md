# Project Management System - API Documentation

## Base URL
```
http://localhost:8000/api
```

## Authentication
All endpoints (except authentication endpoints) require JWT authentication.

**Authorization Header:**
```
Authorization: Bearer {access_token}
```

---

## Authentication Endpoints

### 1. Google OAuth2 Login
**POST** `/api/auth/google/`

**Permission:** Public (AllowAny)

**Request Body:**
```json
{
  "token": "google_id_token_from_frontend"
}
```

**Response (200 OK):**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "email": "user@company.com",
    "full_name": "John Doe",
    "sso_provider": "google",
    "profile_picture": "https://...",
    "is_active": true
  }
}
```

### 2. Refresh Access Token
**POST** `/api/auth/token/refresh/`

**Permission:** Public (AllowAny)

**Request Body:**
```json
{
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

**Response (200 OK):**
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

### 3. Get Current User
**GET** `/api/auth/user/`

**Permission:** Authenticated

**Response (200 OK):**
```json
{
  "id": 1,
  "email": "user@company.com",
  "full_name": "John Doe",
  "sso_provider": "google",
  "profile_picture": "https://...",
  "last_login": "2024-11-09T10:30:00Z",
  "is_active": true
}
```

---

## Project Endpoints

### 1. List Projects
**GET** `/api/projects/`

**Query Parameters:**
- `status` - Filter by status (Planning, Active, On Hold, Completed, Cancelled)
- `priority` - Filter by priority (Low, Medium, High, Critical)
- `is_active` - Filter by active status (true/false)
- `parent_project` - Filter by parent project ID
- `search` - Search in project code, name, description, client name
- `ordering` - Sort by field (e.g., `-created_at`, `project_name`)
- `page` - Page number (default: 1)
- `page_size` - Results per page (default: 50)

**Response (200 OK):**
```json
{
  "count": 100,
  "next": "http://localhost:8000/api/projects/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "project_code": "PRJ-2024-001",
      "project_name": "Enterprise Digital Transformation",
      "status": "Active",
      "priority": "Critical",
      "start_date": "2024-01-01",
      "end_date": "2024-12-31",
      "client_name": "Global Corp Inc",
      "parent_project": null,
      "parent_project_code": null,
      "task_count": 15,
      "has_children": true,
      "is_active": true
    }
  ]
}
```

### 2. Create Project
**POST** `/api/projects/`

**Request Body:**
```json
{
  "project_code": "PRJ-2024-006",
  "project_name": "New Project",
  "description": "Project description",
  "start_date": "2024-11-01",
  "end_date": "2024-12-31",
  "status": "Planning",
  "priority": "High",
  "budget": 500000.00,
  "client_name": "Client Name",
  "parent_project": null,
  "is_active": true
}
```

**Response (201 Created):**
```json
{
  "id": 6,
  "project_code": "PRJ-2024-006",
  "project_name": "New Project",
  ...
}
```

### 3. Get Project Detail
**GET** `/api/projects/{id}/`

**Response (200 OK):**
```json
{
  "id": 1,
  "project_code": "PRJ-2024-001",
  "project_name": "Enterprise Digital Transformation",
  "description": "Complete digital transformation...",
  "start_date": "2024-01-01",
  "end_date": "2024-12-31",
  "status": "Active",
  "priority": "Critical",
  "budget": 5000000.00,
  "client_name": "Global Corp Inc",
  "parent_project": null,
  "parent_project_name": null,
  "task_count": 15,
  "has_children": true,
  "child_projects": [...],
  "assignments": [...],
  "tasks": [...],
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-11-09T10:00:00Z"
}
```

### 4. Update Project
**PUT** `/api/projects/{id}/`  
**PATCH** `/api/projects/{id}/` (partial update)

**Request Body (same as Create)**

### 5. Delete Project
**DELETE** `/api/projects/{id}/`

**Response (204 No Content)**

### 6. Get Project Tree (Hierarchy)
**GET** `/api/projects/tree/`

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "project_code": "PRJ-2024-001",
    "project_name": "Enterprise Digital Transformation",
    "status": "Active",
    "priority": "Critical",
    "start_date": "2024-01-01",
    "end_date": "2024-12-31",
    "task_count": 4,
    "children": [
      {
        "id": 2,
        "project_code": "PRJ-2024-002",
        "project_name": "E-Commerce Platform Redesign",
        "status": "Active",
        "priority": "High",
        "start_date": "2024-02-01",
        "end_date": "2024-08-31",
        "task_count": 8,
        "children": []
      }
    ]
  }
]
```

### 7. Get Project Assignments
**GET** `/api/projects/{id}/assignments/`

### 8. Get Project Tasks
**GET** `/api/projects/{id}/tasks/`

---

## Task Endpoints

### 1. List Tasks
**GET** `/api/tasks/`

**Query Parameters:**
- `status` - Filter by status
- `priority` - Filter by priority
- `project` - Filter by project ID
- `assigned_to` - Filter by assignee ID
- `parent_task` - Filter by parent task ID
- `is_overdue` - Filter overdue tasks (true/false)
- `search` - Search in task code, name, description
- `ordering` - Sort by field
- `page`, `page_size` - Pagination

**Response (200 OK):**
```json
{
  "count": 200,
  "next": "...",
  "previous": null,
  "results": [
    {
      "id": 1,
      "task_code": "TSK-001",
      "task_name": "Project Kickoff and Planning",
      "project": 1,
      "project_code": "PRJ-2024-001",
      "project_name": "Enterprise Digital Transformation",
      "assigned_to": 1,
      "assignee_name": "John Doe",
      "priority": "Critical",
      "status": "Completed",
      "start_date": "2024-01-01",
      "due_date": "2024-01-15",
      "is_overdue": false
    }
  ]
}
```

### 2. Create Task
**POST** `/api/tasks/`

**Request Body:**
```json
{
  "task_code": "TSK-031",
  "task_name": "New Task",
  "description": "Task description",
  "project": 1,
  "assigned_to": 2,
  "parent_task": null,
  "priority": "High",
  "status": "To Do",
  "start_date": "2024-11-10",
  "due_date": "2024-11-30",
  "estimated_hours": 40.00
}
```

### 3. Get Task Detail
**GET** `/api/tasks/{id}/`

**Response (200 OK):**
```json
{
  "id": 1,
  "task_code": "TSK-001",
  "task_name": "Project Kickoff and Planning",
  "description": "Initial project kickoff meeting...",
  "project": 1,
  "project_name": "Enterprise Digital Transformation",
  "assigned_to": 1,
  "assignee_name": "John Doe",
  "parent_task": null,
  "parent_task_name": null,
  "priority": "Critical",
  "status": "Completed",
  "start_date": "2024-01-01",
  "due_date": "2024-01-15",
  "completion_date": "2024-01-14",
  "estimated_hours": 80.00,
  "actual_hours": 75.00,
  "is_overdue": false,
  "has_subtasks": false,
  "subtasks": [],
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-14T18:00:00Z"
}
```

### 4. Update Task
**PUT** `/api/tasks/{id}/`  
**PATCH** `/api/tasks/{id}/`

### 5. Delete Task
**DELETE** `/api/tasks/{id}/`

### 6. Get Task Dependencies
**GET** `/api/tasks/dependencies/`

**Query Parameters:**
- `project` - Filter by project ID

**Response (200 OK):**
```json
[
  {
    "id": 6,
    "task_code": "TSK-006",
    "task_name": "Product Catalog Module",
    "status": "Completed",
    "priority": "High",
    "parent_task": 5,
    "dependencies": {
      "id": 5,
      "task_code": "TSK-005",
      "task_name": "Frontend Development Setup",
      "status": "Completed"
    },
    "dependents": []
  }
]
```

### 7. Complete Task
**POST** `/api/tasks/{id}/complete/`

**Response (200 OK):** Returns updated task with status='Completed'

---

## Team Member Endpoints

### 1. List Team Members
**GET** `/api/team-members/`

**Query Parameters:**
- `is_active` - Filter by active status
- `department` - Filter by department
- `designation` - Filter by designation
- `search` - Search in employee code, name, email, skills
- `ordering` - Sort by field
- `page`, `page_size` - Pagination

**Response (200 OK):**
```json
{
  "count": 50,
  "results": [
    {
      "id": 1,
      "employee_code": "EMP001",
      "first_name": "John",
      "last_name": "Doe",
      "full_name": "John Doe",
      "email": "john.doe@company.com",
      "designation": "Senior Project Manager",
      "department": "Management",
      "is_active": true,
      "active_projects_count": 2
    }
  ]
}
```

### 2. Create Team Member
**POST** `/api/team-members/`

**Request Body:**
```json
{
  "employee_code": "EMP016",
  "first_name": "Jane",
  "last_name": "Wilson",
  "email": "jane.wilson@company.com",
  "phone": "+1-555-0116",
  "designation": "Software Engineer",
  "department": "Engineering",
  "skills": "Python, Django, React, PostgreSQL",
  "date_of_joining": "2024-11-01",
  "is_active": true
}
```

### 3. Get Team Member Detail
**GET** `/api/team-members/{id}/`

**Response (200 OK):**
```json
{
  "id": 1,
  "employee_code": "EMP001",
  "first_name": "John",
  "last_name": "Doe",
  "full_name": "John Doe",
  "email": "john.doe@company.com",
  "phone": "+1-555-0101",
  "designation": "Senior Project Manager",
  "department": "Management",
  "skills": "Project Management, Agile, Scrum, Risk Management",
  "date_of_joining": "2020-01-15",
  "is_active": true,
  "active_projects_count": 2,
  "created_at": "2020-01-15T00:00:00Z",
  "updated_at": "2024-11-09T10:00:00Z"
}
```

### 4. Update Team Member
**PUT** `/api/team-members/{id}/`  
**PATCH** `/api/team-members/{id}/`

### 5. Delete Team Member
**DELETE** `/api/team-members/{id}/`

### 6. Get Team Member Assignments
**GET** `/api/team-members/{id}/assignments/`

### 7. Get Team Member Tasks
**GET** `/api/team-members/{id}/tasks/`

---

## Project Assignment Endpoints

### 1. List Assignments
**GET** `/api/assignments/`

**Query Parameters:**
- `project` - Filter by project ID
- `team_member` - Filter by team member ID
- `is_active` - Filter by active status
- `role` - Filter by role
- `search` - Search in role, team member name, project name
- `ordering` - Sort by field
- `page`, `page_size` - Pagination

**Response (200 OK):**
```json
{
  "count": 100,
  "results": [
    {
      "id": 1,
      "project": 1,
      "project_code": "PRJ-2024-001",
      "project_name": "Enterprise Digital Transformation",
      "team_member": 1,
      "team_member_code": "EMP001",
      "team_member_name": "John Doe",
      "team_member_designation": "Senior Project Manager",
      "role": "Project Manager",
      "assigned_date": "2024-01-01",
      "allocation_percentage": 100.00,
      "is_active": true,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### 2. Create Assignment
**POST** `/api/assignments/`

**Request Body:**
```json
{
  "project": 1,
  "team_member": 5,
  "role": "Developer",
  "assigned_date": "2024-11-10",
  "allocation_percentage": 75.00,
  "is_active": true
}
```

### 3. Get Assignment Detail
**GET** `/api/assignments/{id}/`

### 4. Update Assignment
**PUT** `/api/assignments/{id}/`  
**PATCH** `/api/assignments/{id}/`

### 5. Delete Assignment
**DELETE** `/api/assignments/{id}/`

---

## Task Details View Endpoint (Raw SQL)

### Get Task Details from View
**GET** `/api/task-details/`

**Query Parameters:**
- `project_id` - Filter by project
- `status` - Filter by task status
- `priority` - Filter by task priority
- `assignee_id` - Filter by assignee
- `is_overdue` - Filter overdue (Yes/No/Overdue)
- `search` - Search in task name or description
- `limit` - Number of records (default: 100)
- `offset` - Starting record (default: 0)

**Response (200 OK):**
```json
{
  "count": 30,
  "next": false,
  "previous": false,
  "results": [
    {
      "task_id": 1,
      "task_code": "TSK-001",
      "task_name": "Project Kickoff and Planning",
      "task_description": "Initial project kickoff...",
      "task_priority": "Critical",
      "task_status": "Completed",
      "task_start_date": "2024-01-01",
      "task_due_date": "2024-01-15",
      "completion_date": "2024-01-14",
      "estimated_hours": 80.00,
      "actual_hours": 75.00,
      "parent_task_id": null,
      "parent_task_code": null,
      "parent_task_name": null,
      "project_id": 1,
      "project_code": "PRJ-2024-001",
      "project_name": "Enterprise Digital Transformation",
      "project_status": "Active",
      "project_priority": "Critical",
      "client_name": "Global Corp Inc",
      "assignee_id": 1,
      "assignee_employee_code": "EMP001",
      "assignee_full_name": "John Doe",
      "assignee_email": "john.doe@company.com",
      "assignee_designation": "Senior Project Manager",
      "assignee_department": "Management",
      "is_overdue": "No",
      "days_until_due": null,
      "hours_variance_percentage": -6.25,
      "progress_percentage": 100
    }
  ]
}
```

---

## Dashboard Stats Endpoint

### Get Dashboard Statistics
**GET** `/api/dashboard/stats/`

**Response (200 OK):**
```json
{
  "projects": {
    "total": 5,
    "active": 4,
    "completed": 0,
    "planning": 1
  },
  "tasks": {
    "total": 30,
    "todo": 12,
    "in_progress": 10,
    "completed": 6,
    "blocked": 0,
    "overdue": 2
  },
  "team": {
    "total": 15,
    "assigned": 12
  },
  "budget": {
    "total_budget": 8100000.00
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "field_name": ["Error message"],
  "non_field_errors": ["General error message"]
}
```

### 401 Unauthorized
```json
{
  "detail": "Authentication credentials were not provided."
}
```

### 404 Not Found
```json
{
  "detail": "Not found."
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error"
}
```

---

## Rate Limiting
Currently no rate limiting is implemented. Consider adding for production.

## Pagination
Default pagination: 50 items per page  
Max pagination: 100 items per page

## Filtering
All list endpoints support Django Filter Backend with field-specific filters.

## Searching
All list endpoints support full-text search across specified fields.

## Ordering
All list endpoints support ordering by multiple fields using `ordering` parameter.
Prefix with `-` for descending order (e.g., `-created_at`).
