-- ============================================
-- PROJECT MANAGEMENT SYSTEM - SAMPLE DATA
-- Day 1: INSERT Sample Data
-- ============================================

-- ============================================
-- USERS TABLE - Sample SSO Users
-- ============================================
INSERT INTO users (email, full_name, sso_provider, sso_id, profile_picture, last_login, is_active) VALUES
('admin@company.com', 'Admin User', 'google', 'google_123456', 'https://lh3.googleusercontent.com/a/default1', NOW(), TRUE),
('john.doe@company.com', 'John Doe', 'google', 'google_234567', 'https://lh3.googleusercontent.com/a/default2', NOW(), TRUE),
('jane.smith@company.com', 'Jane Smith', 'google', 'google_345678', 'https://lh3.googleusercontent.com/a/default3', NOW(), TRUE),
('mike.johnson@company.com', 'Mike Johnson', 'google', 'google_456789', 'https://lh3.googleusercontent.com/a/default4', NOW(), TRUE),
('sarah.williams@company.com', 'Sarah Williams', 'google', 'google_567890', 'https://lh3.googleusercontent.com/a/default5', NOW(), TRUE);

-- ============================================
-- TEAM_MEMBERS TABLE - 15 Team Members
-- ============================================
INSERT INTO team_members (employee_code, first_name, last_name, email, phone, designation, department, skills, date_of_joining, is_active) VALUES
('EMP001', 'John', 'Doe', 'john.doe@company.com', '+1-555-0101', 'Senior Project Manager', 'Management', 'Project Management, Agile, Scrum, Risk Management', '2020-01-15', TRUE),
('EMP002', 'Jane', 'Smith', 'jane.smith@company.com', '+1-555-0102', 'Lead Software Engineer', 'Engineering', 'Java, Python, React, AWS, Microservices', '2019-03-20', TRUE),
('EMP003', 'Mike', 'Johnson', 'mike.johnson@company.com', '+1-555-0103', 'Senior Frontend Developer', 'Engineering', 'React, Angular, Vue.js, TypeScript, CSS', '2020-06-10', TRUE),
('EMP004', 'Sarah', 'Williams', 'sarah.williams@company.com', '+1-555-0104', 'Senior Backend Developer', 'Engineering', 'Node.js, Django, PostgreSQL, MongoDB, Redis', '2019-08-05', TRUE),
('EMP005', 'David', 'Brown', 'david.brown@company.com', '+1-555-0105', 'DevOps Engineer', 'Operations', 'Docker, Kubernetes, Jenkins, AWS, Terraform', '2021-02-12', TRUE),
('EMP006', 'Emily', 'Davis', 'emily.davis@company.com', '+1-555-0106', 'QA Lead', 'Quality Assurance', 'Test Automation, Selenium, JMeter, API Testing', '2020-04-18', TRUE),
('EMP007', 'Robert', 'Miller', 'robert.miller@company.com', '+1-555-0107', 'UI/UX Designer', 'Design', 'Figma, Adobe XD, Sketch, User Research, Prototyping', '2021-07-01', TRUE),
('EMP008', 'Lisa', 'Wilson', 'lisa.wilson@company.com', '+1-555-0108', 'Business Analyst', 'Business', 'Requirements Analysis, SQL, Tableau, Process Modeling', '2019-11-22', TRUE),
('EMP009', 'James', 'Moore', 'james.moore@company.com', '+1-555-0109', 'Data Engineer', 'Engineering', 'Python, Spark, Hadoop, Airflow, Data Warehousing', '2020-09-30', TRUE),
('EMP010', 'Patricia', 'Taylor', 'patricia.taylor@company.com', '+1-555-0110', 'Security Specialist', 'Security', 'Penetration Testing, OWASP, Security Audits, Compliance', '2021-03-15', TRUE),
('EMP011', 'Christopher', 'Anderson', 'christopher.anderson@company.com', '+1-555-0111', 'Mobile Developer', 'Engineering', 'React Native, Flutter, iOS, Android, Mobile UI', '2020-12-01', TRUE),
('EMP012', 'Jennifer', 'Thomas', 'jennifer.thomas@company.com', '+1-555-0112', 'Scrum Master', 'Management', 'Agile Coaching, Scrum, Kanban, Team Facilitation', '2021-05-20', TRUE),
('EMP013', 'Daniel', 'Jackson', 'daniel.jackson@company.com', '+1-555-0113', 'Database Administrator', 'Operations', 'MySQL, PostgreSQL, Oracle, Performance Tuning, Backup', '2019-07-10', TRUE),
('EMP014', 'Michelle', 'White', 'michelle.white@company.com', '+1-555-0114', 'Technical Writer', 'Documentation', 'Technical Writing, API Documentation, User Guides', '2021-08-05', TRUE),
('EMP015', 'Kevin', 'Harris', 'kevin.harris@company.com', '+1-555-0115', 'Cloud Architect', 'Architecture', 'AWS, Azure, Cloud Design, Serverless, Microservices', '2019-05-12', TRUE);

-- ============================================
-- PROJECTS TABLE - 5 Projects with Hierarchical Relationships
-- ============================================
INSERT INTO projects (project_code, project_name, description, start_date, end_date, status, priority, budget, client_name, parent_project_id, is_active) VALUES
-- Parent Project 1
('PRJ-2024-001', 'Enterprise Digital Transformation', 'Complete digital transformation initiative for enterprise systems modernization', '2024-01-01', '2024-12-31', 'Active', 'Critical', 5000000.00, 'Global Corp Inc', NULL, TRUE),

-- Child Projects under Enterprise Digital Transformation
('PRJ-2024-002', 'E-Commerce Platform Redesign', 'Redesign and rebuild the e-commerce platform with modern tech stack', '2024-02-01', '2024-08-31', 'Active', 'High', 1500000.00, 'Global Corp Inc', 1, TRUE),

('PRJ-2024-003', 'Mobile App Development', 'Native mobile applications for iOS and Android platforms', '2024-03-15', '2024-10-15', 'Active', 'High', 800000.00, 'Global Corp Inc', 1, TRUE),

-- Parent Project 2
('PRJ-2024-004', 'Data Analytics Platform', 'Build comprehensive data analytics and BI platform', '2024-04-01', '2024-11-30', 'Active', 'Medium', 1200000.00, 'Tech Solutions Ltd', NULL, TRUE),

-- Independent Project
('PRJ-2024-005', 'Security Compliance Upgrade', 'Upgrade security infrastructure to meet SOC2 and ISO27001 compliance', '2024-05-01', '2024-09-30', 'Planning', 'Critical', 600000.00, 'FinTech Partners', NULL, TRUE);

-- ============================================
-- TASKS TABLE - 30 Tasks with Dependencies
-- ============================================

-- Tasks for PRJ-2024-001 (Enterprise Digital Transformation) - Parent Tasks
INSERT INTO tasks (task_code, task_name, description, project_id, assigned_to, parent_task_id, priority, status, start_date, due_date, completion_date, estimated_hours, actual_hours) VALUES
('TSK-001', 'Project Kickoff and Planning', 'Initial project kickoff meeting and planning phase', 1, 1, NULL, 'Critical', 'Completed', '2024-01-01', '2024-01-15', '2024-01-14', 80.00, 75.00),
('TSK-002', 'Requirements Gathering', 'Collect and document all business requirements', 1, 8, NULL, 'High', 'Completed', '2024-01-16', '2024-02-15', '2024-02-14', 120.00, 125.00),
('TSK-003', 'Architecture Design', 'Design overall system architecture', 1, 15, NULL, 'Critical', 'In Progress', '2024-02-16', '2024-03-15', NULL, 160.00, 80.00),
('TSK-004', 'Security Assessment', 'Conduct comprehensive security assessment', 1, 10, NULL, 'High', 'In Progress', '2024-02-20', '2024-03-20', NULL, 100.00, 45.00);

-- Tasks for PRJ-2024-002 (E-Commerce Platform) - Including subtasks
INSERT INTO tasks (task_code, task_name, description, project_id, assigned_to, parent_task_id, priority, status, start_date, due_date, completion_date, estimated_hours, actual_hours) VALUES
('TSK-005', 'Frontend Development Setup', 'Set up React project structure and CI/CD pipeline', 2, 3, NULL, 'High', 'Completed', '2024-02-01', '2024-02-10', '2024-02-09', 40.00, 38.00),
('TSK-006', 'Product Catalog Module', 'Develop product catalog with search and filtering', 2, 2, 5, 'High', 'Completed', '2024-02-11', '2024-03-15', '2024-03-14', 120.00, 118.00),
('TSK-007', 'Shopping Cart Implementation', 'Build shopping cart functionality', 2, 3, 5, 'High', 'In Progress', '2024-03-16', '2024-04-15', NULL, 80.00, 40.00),
('TSK-008', 'Payment Gateway Integration', 'Integrate Stripe and PayPal payment gateways', 2, 4, 5, 'Critical', 'To Do', '2024-04-16', '2024-05-15', NULL, 100.00, NULL),
('TSK-009', 'Backend API Development', 'Develop RESTful APIs for e-commerce operations', 2, 4, NULL, 'High', 'In Progress', '2024-02-15', '2024-04-30', NULL, 200.00, 95.00),
('TSK-010', 'Database Schema Design', 'Design and implement database schema', 2, 13, 9, 'High', 'Completed', '2024-02-15', '2024-03-01', '2024-02-28', 60.00, 58.00),
('TSK-011', 'UI/UX Design', 'Create UI mockups and user experience flows', 2, 7, NULL, 'Medium', 'Completed', '2024-02-01', '2024-02-28', '2024-02-27', 80.00, 82.00),
('TSK-012', 'Performance Testing', 'Load and performance testing of platform', 2, 6, NULL, 'Medium', 'To Do', '2024-07-01', '2024-07-31', NULL, 60.00, NULL);

-- Tasks for PRJ-2024-003 (Mobile App Development)
INSERT INTO tasks (task_code, task_name, description, project_id, assigned_to, parent_task_id, priority, status, start_date, due_date, completion_date, estimated_hours, actual_hours) VALUES
('TSK-013', 'Mobile App Architecture', 'Design mobile app architecture using React Native', 3, 11, NULL, 'High', 'Completed', '2024-03-15', '2024-04-01', '2024-03-31', 80.00, 78.00),
('TSK-014', 'User Authentication Module', 'Implement OAuth2 and biometric authentication', 3, 11, 13, 'Critical', 'In Progress', '2024-04-02', '2024-04-30', NULL, 100.00, 52.00),
('TSK-015', 'Home Screen Development', 'Develop main home screen with navigation', 3, 11, 13, 'High', 'In Progress', '2024-04-15', '2024-05-15', NULL, 60.00, 25.00),
('TSK-016', 'Push Notifications Setup', 'Configure Firebase push notifications', 3, 5, NULL, 'Medium', 'To Do', '2024-05-16', '2024-06-15', NULL, 40.00, NULL),
('TSK-017', 'Offline Mode Implementation', 'Enable offline functionality with data sync', 3, 11, NULL, 'Medium', 'To Do', '2024-06-16', '2024-07-31', NULL, 80.00, NULL),
('TSK-018', 'App Store Deployment', 'Deploy to iOS App Store and Google Play', 3, 11, NULL, 'High', 'To Do', '2024-09-15', '2024-10-15', NULL, 40.00, NULL);

-- Tasks for PRJ-2024-004 (Data Analytics Platform)
INSERT INTO tasks (task_code, task_name, description, project_id, assigned_to, parent_task_id, priority, status, start_date, due_date, completion_date, estimated_hours, actual_hours) VALUES
('TSK-019', 'Data Lake Setup', 'Set up data lake infrastructure on AWS S3', 4, 9, NULL, 'High', 'In Progress', '2024-04-01', '2024-05-01', NULL, 120.00, 60.00),
('TSK-020', 'ETL Pipeline Development', 'Build ETL pipelines using Apache Airflow', 4, 9, 19, 'High', 'In Progress', '2024-05-02', '2024-06-30', NULL, 160.00, 40.00),
('TSK-021', 'Data Warehouse Design', 'Design star schema for data warehouse', 4, 13, 19, 'High', 'To Do', '2024-05-15', '2024-06-15', NULL, 80.00, NULL),
('TSK-022', 'BI Dashboard Development', 'Create interactive BI dashboards', 4, 8, NULL, 'Medium', 'To Do', '2024-07-01', '2024-08-31', NULL, 120.00, NULL),
('TSK-023', 'Real-time Analytics Engine', 'Implement real-time data processing with Kafka', 4, 9, NULL, 'High', 'To Do', '2024-07-15', '2024-09-30', NULL, 200.00, NULL),
('TSK-024', 'Data Visualization Components', 'Build reusable visualization components', 4, 3, NULL, 'Medium', 'To Do', '2024-08-01', '2024-09-30', NULL, 100.00, NULL);

-- Tasks for PRJ-2024-005 (Security Compliance)
INSERT INTO tasks (task_code, task_name, description, project_id, assigned_to, parent_task_id, priority, status, start_date, due_date, completion_date, estimated_hours, actual_hours) VALUES
('TSK-025', 'Security Audit', 'Conduct comprehensive security audit', 5, 10, NULL, 'Critical', 'To Do', '2024-05-01', '2024-05-31', NULL, 100.00, NULL),
('TSK-026', 'Compliance Gap Analysis', 'Analyze gaps for SOC2 and ISO27001 compliance', 5, 10, 25, 'Critical', 'To Do', '2024-06-01', '2024-06-30', NULL, 80.00, NULL),
('TSK-027', 'Access Control Implementation', 'Implement RBAC and MFA across systems', 5, 10, NULL, 'High', 'To Do', '2024-07-01', '2024-07-31', NULL, 120.00, NULL),
('TSK-028', 'Encryption Upgrade', 'Upgrade encryption standards to AES-256', 5, 10, NULL, 'High', 'To Do', '2024-07-15', '2024-08-15', NULL, 60.00, NULL),
('TSK-029', 'Security Documentation', 'Create comprehensive security documentation', 5, 14, NULL, 'Medium', 'To Do', '2024-08-16', '2024-09-15', NULL, 60.00, NULL),
('TSK-030', 'Compliance Certification', 'Complete SOC2 and ISO27001 certification process', 5, 10, NULL, 'Critical', 'To Do', '2024-09-16', '2024-09-30', NULL, 40.00, NULL);

-- ============================================
-- PROJECT_ASSIGNMENTS TABLE - 20 Assignments
-- ============================================
INSERT INTO project_assignments (project_id, team_member_id, role, assigned_date, allocation_percentage, is_active) VALUES
-- Project 1: Enterprise Digital Transformation
(1, 1, 'Project Manager', '2024-01-01', 100.00, TRUE),
(1, 8, 'Business Analyst', '2024-01-15', 75.00, TRUE),
(1, 15, 'Solution Architect', '2024-02-01', 100.00, TRUE),
(1, 10, 'Security Lead', '2024-02-15', 50.00, TRUE),

-- Project 2: E-Commerce Platform
(2, 1, 'Project Manager', '2024-02-01', 50.00, TRUE),
(2, 2, 'Tech Lead', '2024-02-01', 100.00, TRUE),
(2, 3, 'Frontend Developer', '2024-02-01', 100.00, TRUE),
(2, 4, 'Backend Developer', '2024-02-01', 100.00, TRUE),
(2, 7, 'UI/UX Designer', '2024-02-01', 80.00, TRUE),
(2, 6, 'QA Engineer', '2024-06-01', 75.00, TRUE),
(2, 13, 'Database Administrator', '2024-02-15', 40.00, TRUE),

-- Project 3: Mobile App Development
(3, 12, 'Scrum Master', '2024-03-15', 75.00, TRUE),
(3, 11, 'Mobile Developer', '2024-03-15', 100.00, TRUE),
(3, 5, 'DevOps Engineer', '2024-04-01', 30.00, TRUE),
(3, 7, 'UI/UX Designer', '2024-03-15', 50.00, TRUE),

-- Project 4: Data Analytics Platform
(4, 9, 'Data Engineer', '2024-04-01', 100.00, TRUE),
(4, 13, 'Database Administrator', '2024-04-01', 60.00, TRUE),
(4, 8, 'Business Analyst', '2024-04-01', 50.00, TRUE),

-- Project 5: Security Compliance
(5, 10, 'Security Lead', '2024-05-01', 100.00, TRUE),
(5, 14, 'Technical Writer', '2024-08-01', 60.00, TRUE);

-- ============================================
-- DATA SUMMARY
-- ============================================
-- Users: 5 records
-- Team Members: 15 records with diverse roles
-- Projects: 5 records (2 with parent-child relationships)
-- Tasks: 30 records with task dependencies
-- Project Assignments: 20 records with varying allocations
-- ============================================
