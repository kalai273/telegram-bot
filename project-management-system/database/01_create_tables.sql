-- ============================================
-- PROJECT MANAGEMENT SYSTEM - DATABASE SCHEMA
-- Day 1: Table Creation with Constraints and Indexes
-- MySQL 8.x Compatible
-- ============================================

-- Drop existing tables if they exist (in correct order to handle foreign keys)
DROP TABLE IF EXISTS project_assignments;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS team_members;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS users;

-- ============================================
-- USERS TABLE
-- Purpose: Stores authenticated users via SSO
-- ============================================
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    sso_provider VARCHAR(50) NOT NULL DEFAULT 'google',
    sso_id VARCHAR(255) NOT NULL,
    profile_picture VARCHAR(500),
    last_login DATETIME,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_sso_provider_id (sso_provider, sso_id),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- PROJECTS TABLE
-- Purpose: Stores project information with hierarchical support
-- ============================================
CREATE TABLE projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_code VARCHAR(50) NOT NULL UNIQUE,
    project_name VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    status ENUM('Planning', 'Active', 'On Hold', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Planning',
    priority ENUM('Low', 'Medium', 'High', 'Critical') NOT NULL DEFAULT 'Medium',
    budget DECIMAL(15, 2),
    client_name VARCHAR(255),
    parent_project_id BIGINT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    
    -- Foreign key for self-referencing hierarchy
    CONSTRAINT fk_parent_project FOREIGN KEY (parent_project_id) 
        REFERENCES projects(id) ON DELETE SET NULL,
    
    -- Indexes for performance optimization
    INDEX idx_project_code (project_code),
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_parent_project (parent_project_id),
    INDEX idx_is_active (is_active),
    INDEX idx_start_date (start_date),
    INDEX idx_end_date (end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TEAM_MEMBERS TABLE
-- Purpose: Stores team member/employee information
-- ============================================
CREATE TABLE team_members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_code VARCHAR(50) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    designation VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    skills TEXT,
    date_of_joining DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for performance optimization
    INDEX idx_employee_code (employee_code),
    INDEX idx_email (email),
    INDEX idx_department (department),
    INDEX idx_designation (designation),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- TASKS TABLE
-- Purpose: Stores tasks with project linkage and hierarchical support
-- ============================================
CREATE TABLE tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_code VARCHAR(50) NOT NULL UNIQUE,
    task_name VARCHAR(255) NOT NULL,
    description TEXT,
    project_id BIGINT NOT NULL,
    assigned_to BIGINT,
    parent_task_id BIGINT,
    priority ENUM('Low', 'Medium', 'High', 'Critical') NOT NULL DEFAULT 'Medium',
    status ENUM('To Do', 'In Progress', 'In Review', 'Completed', 'Blocked') NOT NULL DEFAULT 'To Do',
    start_date DATE,
    due_date DATE,
    completion_date DATE,
    estimated_hours DECIMAL(8, 2),
    actual_hours DECIMAL(8, 2),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_task_project FOREIGN KEY (project_id) 
        REFERENCES projects(id) ON DELETE CASCADE,
    CONSTRAINT fk_task_assignee FOREIGN KEY (assigned_to) 
        REFERENCES team_members(id) ON DELETE SET NULL,
    CONSTRAINT fk_parent_task FOREIGN KEY (parent_task_id) 
        REFERENCES tasks(id) ON DELETE SET NULL,
    
    -- Indexes for performance optimization
    INDEX idx_task_code (task_code),
    INDEX idx_project_id (project_id),
    INDEX idx_assigned_to (assigned_to),
    INDEX idx_parent_task_id (parent_task_id),
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_due_date (due_date),
    INDEX idx_start_date (start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- PROJECT_ASSIGNMENTS TABLE
-- Purpose: Maps team members to projects with roles and allocation
-- ============================================
CREATE TABLE project_assignments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL,
    team_member_id BIGINT NOT NULL,
    role VARCHAR(100) NOT NULL,
    assigned_date DATE NOT NULL,
    allocation_percentage DECIMAL(5, 2) NOT NULL DEFAULT 100.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign keys
    CONSTRAINT fk_assignment_project FOREIGN KEY (project_id) 
        REFERENCES projects(id) ON DELETE CASCADE,
    CONSTRAINT fk_assignment_member FOREIGN KEY (team_member_id) 
        REFERENCES team_members(id) ON DELETE CASCADE,
    
    -- Unique constraint to prevent duplicate assignments
    UNIQUE KEY uk_project_member (project_id, team_member_id),
    
    -- Indexes for performance optimization
    INDEX idx_project_id (project_id),
    INDEX idx_team_member_id (team_member_id),
    INDEX idx_is_active (is_active),
    INDEX idx_assigned_date (assigned_date),
    
    -- Check constraint for allocation percentage
    CONSTRAINT chk_allocation CHECK (allocation_percentage > 0 AND allocation_percentage <= 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Summary of Created Tables
-- ============================================
-- 1. users: 9 columns, 3 indexes
-- 2. projects: 14 columns, 7 indexes, 1 self-referencing FK
-- 3. team_members: 12 columns, 5 indexes
-- 4. tasks: 16 columns, 8 indexes, 3 FKs (including self-referencing)
-- 5. project_assignments: 9 columns, 4 indexes, 2 FKs, 1 unique constraint
-- ============================================
