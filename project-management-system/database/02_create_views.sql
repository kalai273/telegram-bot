-- ============================================
-- PROJECT MANAGEMENT SYSTEM - DATABASE VIEWS
-- Day 1: Create vw_task_details View
-- ============================================

-- Drop view if exists
DROP VIEW IF EXISTS vw_task_details;

-- ============================================
-- VW_TASK_DETAILS VIEW
-- Purpose: Comprehensive task view with project and assignee information
-- Joins: tasks + projects + team_members
-- ============================================
CREATE VIEW vw_task_details AS
SELECT 
    -- Task Information
    t.id AS task_id,
    t.task_code,
    t.task_name,
    t.description AS task_description,
    t.priority AS task_priority,
    t.status AS task_status,
    t.start_date AS task_start_date,
    t.due_date AS task_due_date,
    t.completion_date,
    t.estimated_hours,
    t.actual_hours,
    t.parent_task_id,
    t.created_at AS task_created_at,
    t.updated_at AS task_updated_at,
    
    -- Parent Task Information
    pt.task_code AS parent_task_code,
    pt.task_name AS parent_task_name,
    
    -- Project Information
    p.id AS project_id,
    p.project_code,
    p.project_name,
    p.status AS project_status,
    p.priority AS project_priority,
    p.client_name,
    p.start_date AS project_start_date,
    p.end_date AS project_end_date,
    
    -- Assignee Information
    tm.id AS assignee_id,
    tm.employee_code AS assignee_employee_code,
    CONCAT(tm.first_name, ' ', tm.last_name) AS assignee_full_name,
    tm.email AS assignee_email,
    tm.designation AS assignee_designation,
    tm.department AS assignee_department,
    tm.skills AS assignee_skills,
    
    -- Calculated Fields
    CASE 
        WHEN t.status = 'Completed' THEN 'Yes'
        WHEN t.due_date < CURDATE() AND t.status != 'Completed' THEN 'Overdue'
        ELSE 'No'
    END AS is_overdue,
    
    CASE 
        WHEN t.due_date IS NOT NULL THEN DATEDIFF(t.due_date, CURDATE())
        ELSE NULL
    END AS days_until_due,
    
    CASE 
        WHEN t.actual_hours IS NOT NULL AND t.estimated_hours IS NOT NULL AND t.estimated_hours > 0 
        THEN ROUND((t.actual_hours / t.estimated_hours) * 100, 2)
        ELSE NULL
    END AS hours_variance_percentage,
    
    -- Task Progress Indicator
    CASE t.status
        WHEN 'To Do' THEN 0
        WHEN 'In Progress' THEN 50
        WHEN 'In Review' THEN 75
        WHEN 'Completed' THEN 100
        WHEN 'Blocked' THEN 25
        ELSE 0
    END AS progress_percentage

FROM tasks t

-- Join with projects (required)
INNER JOIN projects p ON t.project_id = p.id

-- Join with team_members for assignee (optional)
LEFT JOIN team_members tm ON t.assigned_to = tm.id

-- Join with parent task (optional)
LEFT JOIN tasks pt ON t.parent_task_id = pt.id

WHERE p.is_active = TRUE

ORDER BY 
    p.project_name ASC,
    t.priority DESC,
    t.due_date ASC;

-- ============================================
-- View Benefits:
-- 1. Simplified querying for task reports
-- 2. Pre-calculated fields for performance
-- 3. Denormalized data for easier frontend consumption
-- 4. Automatic filtering of inactive projects
-- ============================================
