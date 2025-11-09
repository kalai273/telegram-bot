# Project Management System - Database Schema Documentation

## Entity Relationship Diagram (ASCII Format)

```
┌─────────────────────────┐
│       USERS             │
│─────────────────────────│
│ PK: id (BIGINT)         │
│─────────────────────────│
│ email (VARCHAR) UNIQUE  │
│ full_name (VARCHAR)     │
│ sso_provider (VARCHAR)  │
│ sso_id (VARCHAR)        │
│ profile_picture (VARCHAR)│
│ last_login (DATETIME)   │
│ is_active (BOOLEAN)     │
│ created_at (DATETIME)   │
│ updated_at (DATETIME)   │
└─────────────────────────┘


┌──────────────────────────────────┐
│         PROJECTS                 │
│──────────────────────────────────│
│ PK: id (BIGINT)                  │
│──────────────────────────────────│
│ project_code (VARCHAR) UNIQUE    │
│ project_name (VARCHAR)           │
│ description (TEXT)               │
│ start_date (DATE)                │
│ end_date (DATE)                  │
│ status (ENUM)                    │
│ priority (ENUM)                  │
│ budget (DECIMAL)                 │
│ client_name (VARCHAR)            │
│ FK: parent_project_id (BIGINT) ◄─┼──┐ (Self-Reference)
│ created_at (DATETIME)            │  │ 1:N
│ updated_at (DATETIME)            │  │
│ is_active (BOOLEAN)              │◄─┘
└────────────┬─────────────────────┘
             │ 1
             │
             │ N
             ▼
┌──────────────────────────────────┐        ┌─────────────────────────────┐
│   PROJECT_ASSIGNMENTS            │        │      TEAM_MEMBERS           │
│──────────────────────────────────│        │─────────────────────────────│
│ PK: id (BIGINT)                  │   N:1  │ PK: id (BIGINT)             │
│──────────────────────────────────│◄───────┤─────────────────────────────│
│ FK: project_id (BIGINT)          │        │ employee_code (VARCHAR) UQ  │
│ FK: team_member_id (BIGINT)      │        │ first_name (VARCHAR)        │
│ role (VARCHAR)                   │        │ last_name (VARCHAR)         │
│ assigned_date (DATE)             │        │ email (VARCHAR) UNIQUE      │
│ allocation_percentage (DECIMAL)  │        │ phone (VARCHAR)             │
│ is_active (BOOLEAN)              │        │ designation (VARCHAR)       │
│ created_at (DATETIME)            │        │ department (VARCHAR)        │
│ updated_at (DATETIME)            │        │ skills (TEXT)               │
│ UNIQUE(project_id, team_member_id)│       │ date_of_joining (DATE)      │
└──────────────────────────────────┘        │ is_active (BOOLEAN)         │
                                             │ created_at (DATETIME)       │
             1                               │ updated_at (DATETIME)       │
             │                               └──────────┬──────────────────┘
             │                                          │ 1
             │ N                                        │
             ▼                                          │ N
┌──────────────────────────────────┐                   │
│           TASKS                  │                   │
│──────────────────────────────────│◄──────────────────┘
│ PK: id (BIGINT)                  │
│──────────────────────────────────│
│ task_code (VARCHAR) UNIQUE       │
│ task_name (VARCHAR)              │
│ description (TEXT)               │
│ FK: project_id (BIGINT)          │
│ FK: assigned_to (BIGINT)         │
│ FK: parent_task_id (BIGINT)  ◄───┼──┐ (Self-Reference)
│ priority (ENUM)                  │  │ 1:N
│ status (ENUM)                    │  │
│ start_date (DATE)                │◄─┘
│ due_date (DATE)                  │
│ completion_date (DATE)           │
│ estimated_hours (DECIMAL)        │
│ actual_hours (DECIMAL)           │
│ created_at (DATETIME)            │
│ updated_at (DATETIME)            │
└──────────────────────────────────┘
```

## Table Relationships

### 1. USERS Table (Independent)
- **Purpose**: Authentication and user identity management
- **Relationships**: None (independent table for SSO users)
- **Cardinality**: N/A

### 2. PROJECTS Table (Self-Referencing)
- **Purpose**: Project information and hierarchy management
- **Relationships**:
  - Self-referencing: `parent_project_id` → `projects.id` (1:N)
- **Cardinality**: 
  - One parent project can have many child projects
  - One child project belongs to zero or one parent project

### 3. TEAM_MEMBERS Table (Independent)
- **Purpose**: Employee/team member information
- **Relationships**: Referenced by TASKS and PROJECT_ASSIGNMENTS
- **Cardinality**: N/A (base table)

### 4. TASKS Table (Complex Relationships)
- **Purpose**: Task tracking with project linkage and hierarchy
- **Relationships**:
  - Many-to-One: `project_id` → `projects.id` (N:1)
  - Many-to-One: `assigned_to` → `team_members.id` (N:1, optional)
  - Self-referencing: `parent_task_id` → `tasks.id` (1:N, optional)
- **Cardinality**:
  - Many tasks belong to one project (required)
  - Many tasks can be assigned to one team member (optional)
  - One parent task can have many subtasks (optional)

### 5. PROJECT_ASSIGNMENTS Table (Junction Table)
- **Purpose**: Many-to-Many relationship between projects and team members
- **Relationships**:
  - Many-to-One: `project_id` → `projects.id` (N:1)
  - Many-to-One: `team_member_id` → `team_members.id` (N:1)
- **Cardinality**:
  - Many assignments belong to one project
  - Many assignments belong to one team member
  - One project can have many team member assignments
  - One team member can be assigned to many projects

## Table Definitions

### 1. USERS

**Purpose**: Stores authenticated users who log in via SSO (Google OAuth2)

| Column | Data Type | Constraints | Description |
|--------|-----------|-------------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Unique user identifier |
| email | VARCHAR(255) | NOT NULL, UNIQUE | User email address (login identifier) |
| full_name | VARCHAR(255) | NOT NULL | User's full name from SSO |
| sso_provider | VARCHAR(50) | NOT NULL, DEFAULT 'google' | SSO provider name |
| sso_id | VARCHAR(255) | NOT NULL | Unique identifier from SSO provider |
| profile_picture | VARCHAR(500) | NULL | URL to user's profile picture |
| last_login | DATETIME | NULL | Timestamp of last login |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Active status flag |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| updated_at | DATETIME | NOT NULL, ON UPDATE CURRENT_TIMESTAMP | Record update timestamp |

**Indexes**:
- `idx_email`: Fast lookup by email
- `idx_sso_provider_id`: Fast lookup by SSO provider and ID
- `idx_is_active`: Filter active users

---

### 2. PROJECTS

**Purpose**: Stores project information with support for hierarchical project structures

| Column | Data Type | Constraints | Description |
|--------|-----------|-------------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Unique project identifier |
| project_code | VARCHAR(50) | NOT NULL, UNIQUE | Human-readable project code |
| project_name | VARCHAR(255) | NOT NULL | Project name |
| description | TEXT | NULL | Detailed project description |
| start_date | DATE | NULL | Project start date |
| end_date | DATE | NULL | Project end date |
| status | ENUM | NOT NULL, DEFAULT 'Planning' | Project status: Planning, Active, On Hold, Completed, Cancelled |
| priority | ENUM | NOT NULL, DEFAULT 'Medium' | Project priority: Low, Medium, High, Critical |
| budget | DECIMAL(15,2) | NULL | Project budget in currency |
| client_name | VARCHAR(255) | NULL | Client or customer name |
| parent_project_id | BIGINT | NULL, FK → projects.id | Parent project for hierarchical structure |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| updated_at | DATETIME | NOT NULL, ON UPDATE CURRENT_TIMESTAMP | Record update timestamp |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Active status flag |

**Indexes**:
- `idx_project_code`: Fast lookup by project code
- `idx_status`: Filter by project status
- `idx_priority`: Filter by priority
- `idx_parent_project`: Query child projects
- `idx_is_active`: Filter active projects
- `idx_start_date`, `idx_end_date`: Date range queries

**Foreign Keys**:
- `fk_parent_project`: Self-referencing for project hierarchy (ON DELETE SET NULL)

---

### 3. TEAM_MEMBERS

**Purpose**: Stores employee/team member information

| Column | Data Type | Constraints | Description |
|--------|-----------|-------------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Unique team member identifier |
| employee_code | VARCHAR(50) | NOT NULL, UNIQUE | Employee code/ID |
| first_name | VARCHAR(100) | NOT NULL | First name |
| last_name | VARCHAR(100) | NOT NULL | Last name |
| email | VARCHAR(255) | NOT NULL, UNIQUE | Email address |
| phone | VARCHAR(20) | NULL | Phone number |
| designation | VARCHAR(100) | NOT NULL | Job title/designation |
| department | VARCHAR(100) | NOT NULL | Department name |
| skills | TEXT | NULL | Comma-separated skills list |
| date_of_joining | DATE | NOT NULL | Date of joining the organization |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Active employee status |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| updated_at | DATETIME | NOT NULL, ON UPDATE CURRENT_TIMESTAMP | Record update timestamp |

**Indexes**:
- `idx_employee_code`: Fast lookup by employee code
- `idx_email`: Fast lookup by email
- `idx_department`: Filter by department
- `idx_designation`: Filter by designation
- `idx_is_active`: Filter active employees

---

### 4. TASKS

**Purpose**: Stores task information with project linkage, assignments, and task hierarchy

| Column | Data Type | Constraints | Description |
|--------|-----------|-------------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Unique task identifier |
| task_code | VARCHAR(50) | NOT NULL, UNIQUE | Human-readable task code |
| task_name | VARCHAR(255) | NOT NULL | Task name |
| description | TEXT | NULL | Detailed task description |
| project_id | BIGINT | NOT NULL, FK → projects.id | Associated project |
| assigned_to | BIGINT | NULL, FK → team_members.id | Assigned team member |
| parent_task_id | BIGINT | NULL, FK → tasks.id | Parent task for subtasks |
| priority | ENUM | NOT NULL, DEFAULT 'Medium' | Task priority: Low, Medium, High, Critical |
| status | ENUM | NOT NULL, DEFAULT 'To Do' | Task status: To Do, In Progress, In Review, Completed, Blocked |
| start_date | DATE | NULL | Task start date |
| due_date | DATE | NULL | Task due date |
| completion_date | DATE | NULL | Actual completion date |
| estimated_hours | DECIMAL(8,2) | NULL | Estimated effort in hours |
| actual_hours | DECIMAL(8,2) | NULL | Actual effort spent in hours |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| updated_at | DATETIME | NOT NULL, ON UPDATE CURRENT_TIMESTAMP | Record update timestamp |

**Indexes**:
- `idx_task_code`: Fast lookup by task code
- `idx_project_id`: Filter tasks by project
- `idx_assigned_to`: Filter tasks by assignee
- `idx_parent_task_id`: Query subtasks
- `idx_status`: Filter by task status
- `idx_priority`: Filter by priority
- `idx_due_date`, `idx_start_date`: Date queries

**Foreign Keys**:
- `fk_task_project`: Links to projects table (ON DELETE CASCADE)
- `fk_task_assignee`: Links to team_members table (ON DELETE SET NULL)
- `fk_parent_task`: Self-referencing for task hierarchy (ON DELETE SET NULL)

---

### 5. PROJECT_ASSIGNMENTS

**Purpose**: Junction table managing many-to-many relationship between projects and team members

| Column | Data Type | Constraints | Description |
|--------|-----------|-------------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT | Unique assignment identifier |
| project_id | BIGINT | NOT NULL, FK → projects.id | Associated project |
| team_member_id | BIGINT | NOT NULL, FK → team_members.id | Associated team member |
| role | VARCHAR(100) | NOT NULL | Role in the project |
| assigned_date | DATE | NOT NULL | Assignment date |
| allocation_percentage | DECIMAL(5,2) | NOT NULL, DEFAULT 100.00 | Percentage of time allocated (1-100) |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Active assignment status |
| created_at | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| updated_at | DATETIME | NOT NULL, ON UPDATE CURRENT_TIMESTAMP | Record update timestamp |

**Indexes**:
- `idx_project_id`: Fast lookup by project
- `idx_team_member_id`: Fast lookup by team member
- `idx_is_active`: Filter active assignments
- `idx_assigned_date`: Date queries

**Foreign Keys**:
- `fk_assignment_project`: Links to projects table (ON DELETE CASCADE)
- `fk_assignment_member`: Links to team_members table (ON DELETE CASCADE)

**Constraints**:
- `uk_project_member`: UNIQUE constraint on (project_id, team_member_id) - prevents duplicate assignments
- `chk_allocation`: CHECK constraint ensuring allocation_percentage between 0 and 100

---

## Database View: vw_task_details

**Purpose**: Denormalized view combining task, project, and team member information for reporting

**Source Tables**: tasks, projects, team_members (with JOINs)

**Key Features**:
- Joins tasks with their projects (INNER JOIN)
- Joins tasks with assignees (LEFT JOIN - optional)
- Joins tasks with parent tasks (LEFT JOIN - optional)
- Filters only active projects
- Calculates derived fields:
  - `is_overdue`: Indicates if task is overdue
  - `days_until_due`: Days remaining until due date
  - `hours_variance_percentage`: Variance between estimated and actual hours
  - `progress_percentage`: Progress based on task status

**Use Cases**:
- Task reporting dashboards
- Performance analytics
- Overdue task identification
- Resource utilization tracking

---

## Indexing Strategy

### Performance Optimization:
1. **Primary Keys**: All tables use AUTO_INCREMENT BIGINT for scalability
2. **Unique Constraints**: On business keys (codes, emails) for data integrity
3. **Foreign Key Indexes**: Automatic indexes on all FK columns for join performance
4. **Status/Priority Indexes**: For common filtering operations
5. **Date Indexes**: For temporal queries and date range filtering
6. **Composite Indexes**: On frequently queried combinations (sso_provider + sso_id)

### Query Optimization Patterns:
- Project hierarchy queries: `idx_parent_project`
- Task assignment queries: `idx_assigned_to`, `idx_project_id`
- Active record filtering: `idx_is_active` on all relevant tables
- Team member lookups: `idx_employee_code`, `idx_email`

---

## Data Integrity Rules

### Cascade Behaviors:
1. **ON DELETE CASCADE**:
   - Tasks when project is deleted
   - Project assignments when project or team member is deleted
   
2. **ON DELETE SET NULL**:
   - Task assignee when team member is deleted (task remains)
   - Parent project when parent is deleted (child becomes independent)
   - Parent task when parent task is deleted (subtask becomes independent)

### Business Rules:
1. Project codes must be unique across all projects
2. Employee codes and emails must be unique across all team members
3. Task codes must be unique across all tasks
4. A team member can only be assigned once to a project (UNIQUE constraint)
5. Allocation percentage must be between 0 and 100
6. ENUM values constrain status and priority to valid values

---

## Scalability Considerations

1. **Storage Engine**: InnoDB for ACID compliance and foreign key support
2. **Character Set**: utf8mb4 for full Unicode support including emojis
3. **ID Type**: BIGINT (max: 9,223,372,036,854,775,807) for high-scale systems
4. **Timestamp Precision**: DATETIME for timezone-agnostic storage
5. **Decimal Precision**: Appropriate precision for financial (budget) and time (hours) data

---

## Database Size Estimates (Production)

Assuming moderate usage:
- **Projects**: ~10,000 records = ~5 MB
- **Team Members**: ~1,000 records = ~500 KB
- **Tasks**: ~100,000 records = ~50 MB
- **Project Assignments**: ~5,000 records = ~2 MB
- **Users**: ~500 records = ~200 KB
- **Indexes**: ~30% overhead = ~20 MB

**Total Estimated Size**: ~80-100 MB for core data

With growth to 1M tasks: ~500-750 MB
