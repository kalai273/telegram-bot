# Project Management System - Complete Implementation Guide

A comprehensive, production-ready Project Management System built with React.js 18+, Django 4.x, MySQL 8.x, and Google OAuth2 SSO.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Day-wise Implementation Breakdown](#day-wise-implementation-breakdown)
- [Installation & Setup](#installation--setup)
- [Database Setup](#database-setup)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [API Documentation](#api-documentation)
- [Authentication Flow](#authentication-flow)
- [Component Structure](#component-structure)
- [Deployment](#deployment)
- [Testing](#testing)
- [Contributing](#contributing)

---

## 🎯 Overview

The Project Management System is a full-stack web application designed to help teams organize work, track progress, and visualize project structures. It supports hierarchical project management, task dependencies, team allocation, and real-time progress tracking.

### Key Capabilities

- **Hierarchical Project Management**: Parent-child project relationships
- **Task Dependencies**: Parent task relationships and dependency tracking
- **Team Allocation**: Assign team members to projects with roles and allocation percentages
- **Progress Visualization**: Project tree views and detailed data grids
- **Secure Authentication**: Google OAuth2 SSO with JWT tokens
- **RESTful API**: Complete REST API with Django REST Framework
- **Responsive UI**: Modern React interface with Material-UI components

---

## ✨ Features

### 🔐 Authentication & Security
- Google OAuth 2.0 Single Sign-On (SSO)
- JWT-based authentication (Access + Refresh tokens)
- Protected API endpoints
- Automatic token refresh
- Secure session management

### 📊 Project Management
- CRUD operations for projects
- Hierarchical project structure (parent-child relationships)
- Project status tracking (Planning, Active, On Hold, Completed, Cancelled)
- Priority levels (Low, Medium, High, Critical)
- Budget tracking
- Client management

### ✅ Task Management
- CRUD operations for tasks
- Task dependencies (parent-child relationships)
- Task assignments to team members
- Status tracking (To Do, In Progress, In Review, Completed, Blocked)
- Due date tracking and overdue indicators
- Estimated vs. actual hours tracking

### 👥 Team Management
- Employee/team member records
- Skills tracking
- Department and designation management
- Project assignment tracking
- Allocation percentage per project

### 📈 Reporting & Visualization
- Task details view (using database view with joins)
- Project hierarchy tree view
- Task dependencies visualization
- Dashboard statistics
- Sortable and filterable data grids
- Export functionality

---

## 🛠️ Technology Stack

### Backend
- **Framework**: Django 4.2.7
- **API**: Django REST Framework 3.14.0
- **Authentication**: Simple JWT 5.3.0 + Google OAuth2
- **Database**: MySQL 8.x
- **CORS**: django-cors-headers
- **Environment**: python-dotenv

### Frontend
- **Framework**: React 18.2.0
- **Routing**: React Router DOM 6.20.0
- **UI Library**: Material-UI (MUI) 5.14.18
- **Data Grid**: MUI X Data Grid
- **OAuth**: @react-oauth/google
- **HTTP Client**: Axios 1.6.2
- **Date Management**: date-fns 2.30.0

### Database
- **RDBMS**: MySQL 8.x
- **Tables**: 5 main tables + 1 database view
- **Features**: Foreign keys, indexes, constraints, self-referencing relationships

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React)                         │
│  - Components: Forms, Grids, Tree View                      │
│  - State Management: Context API                             │
│  - Routing: React Router                                     │
│  - UI: Material-UI                                           │
└────────────┬────────────────────────────────────────────────┘
             │ REST API (HTTP/HTTPS)
             │ JWT Authentication
┌────────────▼────────────────────────────────────────────────┐
│                  Backend (Django + DRF)                      │
│  - Models: ORM for database tables                           │
│  - Serializers: Data validation & transformation             │
│  - ViewSets: CRUD operations                                 │
│  - Authentication: JWT + Google OAuth2                       │
│  - Middleware: CORS, Authentication                          │
└────────────┬────────────────────────────────────────────────┘
             │ MySQL Connection
┌────────────▼────────────────────────────────────────────────┐
│                    Database (MySQL 8.x)                      │
│  Tables:                                                      │
│  - users (SSO accounts)                                      │
│  - projects (with parent_project_id)                         │
│  - team_members                                              │
│  - tasks (with parent_task_id, project_id, assigned_to)     │
│  - project_assignments                                       │
│  Views:                                                       │
│  - vw_task_details (denormalized task view)                 │
└──────────────────────────────────────────────────────────────┘
```

---

## 📅 Day-wise Implementation Breakdown

### Day 1: Environment Setup & Database Design ✅

**Deliverables:**
- ✅ Complete SQL scripts for 5 tables with constraints and indexes
- ✅ Database view (vw_task_details) with JOIN statements
- ✅ Sample data: 5 projects, 15 team members, 30 tasks, 20 assignments
- ✅ ER diagram and schema documentation

**Files Created:**
- `database/01_create_tables.sql`
- `database/02_create_views.sql`
- `database/03_sample_data.sql`
- `database/DATABASE_SCHEMA.md`

### Day 2: Backend Development - REST APIs ✅

**Deliverables:**
- ✅ Django models for all 5 tables
- ✅ Serializers with nested relationships
- ✅ CRUD API views for all resources
- ✅ Project tree endpoint (`/api/projects/tree/`)
- ✅ Task dependencies endpoint (`/api/tasks/dependencies/`)
- ✅ Task details view endpoint (raw SQL)
- ✅ API documentation
- ✅ Postman collection

**Files Created:**
- `backend/api/models.py`
- `backend/api/serializers.py`
- `backend/api/views.py`
- `backend/api/urls.py`
- `backend/api/admin.py`
- `backend/project_management/settings.py`
- `backend/requirements.txt`
- `backend/API_DOCUMENTATION.md`
- `backend/Postman_Collection.json`

### Day 3: SSO Authentication Implementation ✅

**Deliverables:**
- ✅ Google OAuth2 configuration guide
- ✅ Django authentication views (Google SSO + JWT)
- ✅ Token refresh endpoints
- ✅ Authentication middleware configuration
- ✅ Complete authentication documentation
- ✅ Testing scripts

**Files Created:**
- `backend/api/auth_views.py`
- `backend/GOOGLE_OAUTH2_SETUP.md`
- `backend/AUTHENTICATION_GUIDE.md`

### Day 4: React Frontend - UI & Forms ✅

**Deliverables:**
- ✅ Login component with Google OAuth2
- ✅ Authentication service (JWT management)
- ✅ Protected route wrapper
- ✅ Layout component with navigation
- ✅ Project Form (Create/Edit)
- ✅ Task Form (Create/Edit)
- ✅ Team Member Form (Create/Edit)
- ✅ Assignment Form
- ✅ API integration with Axios
- ✅ Responsive design

**Files Created:**
- `frontend/package.json`
- `frontend/src/App.js`
- `frontend/src/services/api.js`
- `frontend/src/contexts/AuthContext.js`
- `frontend/src/pages/Login.jsx`
- `frontend/src/components/ProtectedRoute.jsx`
- `frontend/src/components/Layout.jsx`
- `frontend/src/components/ProjectForm.jsx`
- `frontend/src/components/TaskForm.jsx`
- `frontend/src/components/TeamMemberForm.jsx`
- `frontend/src/components/AssignmentForm.jsx`

### Day 5: Data Grid & Tree View Implementation ✅

**Deliverables:**
- ✅ Task Grid with sorting, filtering, pagination, search
- ✅ Team Member Grid
- ✅ Project Tree View (hierarchical visualization)
- ✅ Delete operations with confirmation dialogs
- ✅ Status and priority indicators
- ✅ Complete CRUD integration
- ✅ Comprehensive README

**Files Created:**
- `frontend/src/pages/Tasks.jsx`
- `frontend/src/pages/Team.jsx`
- `frontend/src/pages/Projects.jsx`
- `frontend/src/pages/Dashboard.jsx`
- `frontend/src/pages/Reports.jsx`
- `README.md` (this file)

---

## 🚀 Installation & Setup

### Prerequisites

- **Node.js**: v16+ and npm/yarn
- **Python**: 3.9+
- **MySQL**: 8.0+
- **Git**: Latest version
- **Google Cloud Console**: Account for OAuth2 credentials

### Clone Repository

```bash
git clone <repository-url>
cd project-management-system
```

---

## 💾 Database Setup

### 1. Create MySQL Database

```bash
mysql -u root -p
```

```sql
CREATE DATABASE project_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pm_user'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON project_management.* TO 'pm_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 2. Execute SQL Scripts

```bash
# Navigate to database directory
cd database

# Create tables
mysql -u pm_user -p project_management < 01_create_tables.sql

# Create views
mysql -u pm_user -p project_management < 02_create_views.sql

# Insert sample data
mysql -u pm_user -p project_management < 03_sample_data.sql
```

### 3. Verify Database

```bash
mysql -u pm_user -p project_management

SHOW TABLES;
SELECT COUNT(*) FROM projects;
SELECT COUNT(*) FROM tasks;
SELECT COUNT(*) FROM team_members;
SELECT * FROM vw_task_details LIMIT 5;
```

---

## 🔧 Backend Setup

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Create Virtual Environment

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create `.env` file in `backend/` directory:

```env
# Django Settings
SECRET_KEY=your-django-secret-key-here-generate-new-one
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database Configuration
DB_NAME=project_management
DB_USER=pm_user
DB_PASSWORD=secure_password
DB_HOST=localhost
DB_PORT=3306

# Google OAuth2 Configuration
GOOGLE_OAUTH2_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_OAUTH2_CLIENT_SECRET=your-client-secret
GOOGLE_OAUTH2_REDIRECT_URI=http://localhost:3000/auth/callback

# CORS Configuration
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### 5. Run Django Migrations (Optional - Tables already created via SQL)

```bash
# Create migrations (only if you want Django to manage schema)
python manage.py makemigrations

# Apply migrations
python manage.py migrate
```

### 6. Create Django Superuser

```bash
python manage.py createsuperuser
```

### 7. Run Development Server

```bash
python manage.py runserver
```

Backend will be available at: `http://localhost:8000`

---

## 💻 Frontend Setup

### 1. Navigate to Frontend Directory

```bash
cd frontend
```

### 2. Install Dependencies

```bash
# Using npm
npm install

# Or using yarn
yarn install
```

### 3. Configure Environment Variables

Create `.env` file in `frontend/` directory:

```env
REACT_APP_API_BASE_URL=http://localhost:8000/api
REACT_APP_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

### 4. Start Development Server

```bash
# Using npm
npm start

# Or using yarn
yarn start
```

Frontend will be available at: `http://localhost:3000`

---

## 📚 API Documentation

### Base URL
```
http://localhost:8000/api
```

### Authentication
All endpoints (except auth endpoints) require JWT authentication:
```
Authorization: Bearer {access_token}
```

### Main Endpoints

#### Authentication
- `POST /api/auth/google/` - Login with Google
- `POST /api/auth/token/refresh/` - Refresh access token
- `GET /api/auth/user/` - Get current user

#### Projects
- `GET /api/projects/` - List all projects
- `POST /api/projects/` - Create project
- `GET /api/projects/{id}/` - Get project details
- `PUT /api/projects/{id}/` - Update project
- `DELETE /api/projects/{id}/` - Delete project
- `GET /api/projects/tree/` - Get project hierarchy

#### Tasks
- `GET /api/tasks/` - List all tasks
- `POST /api/tasks/` - Create task
- `GET /api/tasks/{id}/` - Get task details
- `PUT /api/tasks/{id}/` - Update task
- `DELETE /api/tasks/{id}/` - Delete task
- `GET /api/tasks/dependencies/` - Get task dependencies

#### Team Members
- `GET /api/team-members/` - List all team members
- `POST /api/team-members/` - Create team member
- `GET /api/team-members/{id}/` - Get team member details
- `PUT /api/team-members/{id}/` - Update team member
- `DELETE /api/team-members/{id}/` - Delete team member

#### Assignments
- `GET /api/assignments/` - List all assignments
- `POST /api/assignments/` - Create assignment
- `PUT /api/assignments/{id}/` - Update assignment
- `DELETE /api/assignments/{id}/` - Delete assignment

#### Reports
- `GET /api/task-details/` - Get denormalized task view
- `GET /api/dashboard/stats/` - Get dashboard statistics

For detailed API documentation, see `backend/API_DOCUMENTATION.md`

For testing, import `backend/Postman_Collection.json` into Postman.

---

## 🔐 Authentication Flow

### 1. Google OAuth2 Setup

Follow the complete guide in `backend/GOOGLE_OAUTH2_SETUP.md`

Key steps:
1. Create Google Cloud Project
2. Enable Google+ API
3. Configure OAuth consent screen
4. Create OAuth 2.0 credentials
5. Add authorized domains and redirect URIs

### 2. Frontend Authentication

```javascript
// User clicks "Login with Google"
// Google OAuth returns ID token
// Frontend sends token to backend

const result = await login(googleToken);
// Backend verifies token with Google
// Backend creates/updates user record
// Backend returns JWT tokens

// Store tokens
localStorage.setItem('access_token', result.access);
localStorage.setItem('refresh_token', result.refresh);
```

### 3. API Requests

```javascript
// Axios automatically injects token
api.get('/projects/'); // Includes: Authorization: Bearer {token}

// Token refresh happens automatically on 401
// See: frontend/src/services/api.js
```

For complete authentication guide, see `backend/AUTHENTICATION_GUIDE.md`

---

## 📁 Component Structure

### Frontend Directory Structure

```
frontend/src/
├── components/
│   ├── Layout.jsx              # Main layout with navigation
│   ├── ProtectedRoute.jsx      # Route protection wrapper
│   ├── ProjectForm.jsx         # Project create/edit form
│   ├── TaskForm.jsx            # Task create/edit form
│   ├── TeamMemberForm.jsx      # Team member create/edit form
│   └── AssignmentForm.jsx      # Assignment form
├── contexts/
│   └── AuthContext.js          # Authentication context
├── pages/
│   ├── Login.jsx               # Login page
│   ├── Dashboard.jsx           # Dashboard with stats
│   ├── Projects.jsx            # Projects page with tree view
│   ├── Tasks.jsx               # Tasks page with data grid
│   ├── Team.jsx                # Team members page
│   └── Reports.jsx             # Reports page
├── services/
│   └── api.js                  # API service with Axios
├── App.js                      # Main app component
└── index.js                    # Entry point
```

### Backend Directory Structure

```
backend/
├── api/
│   ├── models.py               # Django models
│   ├── serializers.py          # DRF serializers
│   ├── views.py                # API views
│   ├── auth_views.py           # Authentication views
│   ├── urls.py                 # API URLs
│   └── admin.py                # Django admin
├── project_management/
│   ├── settings.py             # Django settings
│   ├── urls.py                 # Main URLs
│   └── wsgi.py                 # WSGI config
├── requirements.txt            # Python dependencies
├── manage.py                   # Django management
├── API_DOCUMENTATION.md        # API docs
├── GOOGLE_OAUTH2_SETUP.md      # OAuth setup guide
└── AUTHENTICATION_GUIDE.md     # Auth implementation guide
```

---

## 🚢 Deployment

### Production Checklist

#### Backend
- [ ] Set `DEBUG=False` in Django settings
- [ ] Use production secret key
- [ ] Configure production database
- [ ] Set up HTTPS
- [ ] Configure production CORS origins
- [ ] Set up static file serving
- [ ] Configure logging
- [ ] Set up error monitoring (Sentry)
- [ ] Enable HSTS headers
- [ ] Set up database backups

#### Frontend
- [ ] Update API base URL to production
- [ ] Build production bundle: `npm run build`
- [ ] Configure CDN for static assets
- [ ] Set up HTTPS
- [ ] Enable service workers (if needed)
- [ ] Configure error tracking
- [ ] Optimize bundle size
- [ ] Set up CI/CD pipeline

#### Google OAuth
- [ ] Add production domain to authorized domains
- [ ] Update redirect URIs
- [ ] Use production OAuth credentials
- [ ] Verify OAuth consent screen

### Deployment Options

#### Backend Deployment
- **PaaS**: Heroku, Railway, Render
- **Cloud**: AWS (EC2, ECS), Google Cloud (App Engine), Azure
- **Traditional**: VPS (DigitalOcean, Linode)

#### Frontend Deployment
- **Static Hosting**: Vercel, Netlify, GitHub Pages
- **CDN**: CloudFlare, AWS CloudFront
- **Traditional**: Nginx, Apache

#### Database
- **Managed**: AWS RDS, Google Cloud SQL, Azure Database
- **Traditional**: Self-hosted MySQL

---

## 🧪 Testing

### Backend Testing

```bash
# Run Django tests
python manage.py test

# Run specific test
python manage.py test api.tests.test_models
```

### Frontend Testing

```bash
# Run React tests
npm test

# Run with coverage
npm test -- --coverage
```

### API Testing

Import `backend/Postman_Collection.json` into Postman and run the collection.

---

## 📊 Database Schema Summary

### Tables

1. **users**: SSO user authentication (9 columns, 3 indexes)
2. **projects**: Project management with hierarchy (14 columns, 7 indexes)
3. **team_members**: Employee records (12 columns, 5 indexes)
4. **tasks**: Task management with dependencies (16 columns, 8 indexes)
5. **project_assignments**: Team-project allocation (9 columns, 4 indexes)

### Views

1. **vw_task_details**: Denormalized task view with project and assignee info

### Key Relationships

- **Projects**: Self-referencing parent-child
- **Tasks**: Linked to projects, team members, parent tasks
- **Assignments**: Junction table for projects and team members

See `database/DATABASE_SCHEMA.md` for complete schema documentation.

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/AmazingFeature`
3. Commit changes: `git commit -m 'Add AmazingFeature'`
4. Push to branch: `git push origin feature/AmazingFeature`
5. Open Pull Request

---

## 📝 License

This project is licensed under the MIT License.

---

## 👥 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Check existing documentation
- Review API documentation
- Consult authentication guide

---

## 🎉 Acknowledgments

- Django REST Framework team
- React and Material-UI teams
- Google OAuth2 documentation
- Open source community

---

**Built with ❤️ for efficient project management**

**Version**: 1.0.0  
**Last Updated**: November 2024  
**Status**: Production Ready ✅
