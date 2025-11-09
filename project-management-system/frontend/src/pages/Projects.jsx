/**
 * Projects Page with Tree View
 */
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Chip,
  TreeView,
  TreeItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  ChevronRight as ChevronRightIcon,
  AccountTree as TreeIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import ProjectForm from '../components/ProjectForm';
import { projectsAPI } from '../services/api';

const ProjectsPage = () => {
  const [projects, setProjects] = useState([]);
  const [treeData, setTreeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewMode, setViewMode] = useState('tree'); // 'tree' or 'list'

  useEffect(() => {
    fetchProjects();
    fetchTreeData();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await projectsAPI.list({ is_active: true });
      setProjects(response.data.results || []);
      setError('');
    } catch (err) {
      setError('Failed to fetch projects');
      console.error('Error fetching projects:', err);
    }
  };

  const fetchTreeData = async () => {
    setLoading(true);
    try {
      const response = await projectsAPI.getTree();
      setTreeData(response.data || []);
      setError('');
    } catch (err) {
      setError('Failed to fetch project tree');
      console.error('Error fetching project tree:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setSelectedProject(null);
    setFormOpen(true);
  };

  const handleEdit = (project) => {
    setSelectedProject(project);
    setFormOpen(true);
  };

  const handleDeleteClick = (project) => {
    setProjectToDelete(project);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await projectsAPI.delete(projectToDelete.id);
      setSuccess('Project deleted successfully');
      setDeleteDialogOpen(false);
      setProjectToDelete(null);
      fetchProjects();
      fetchTreeData();
    } catch (err) {
      setError('Failed to delete project');
      console.error('Error deleting project:', err);
    }
  };

  const handleFormSuccess = () => {
    setSuccess(selectedProject ? 'Project updated successfully' : 'Project created successfully');
    fetchProjects();
    fetchTreeData();
  };

  const getStatusColor = (status) => {
    const colors = {
      Planning: 'default',
      Active: 'primary',
      'On Hold': 'warning',
      Completed: 'success',
      Cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      Low: 'default',
      Medium: 'info',
      High: 'warning',
      Critical: 'error',
    };
    return colors[priority] || 'default';
  };

  const renderTreeItem = (node) => (
    <TreeItem
      key={node.id}
      nodeId={String(node.id)}
      label={
        <Box sx={{ display: 'flex', alignItems: 'center', py: 1 }}>
          <TreeIcon sx={{ mr: 1, fontSize: 20 }} />
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
              {node.project_code} - {node.project_name}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
              <Chip label={node.status} color={getStatusColor(node.status)} size="small" />
              <Chip label={node.priority} color={getPriorityColor(node.priority)} size="small" />
              <Chip label={`${node.task_count} tasks`} size="small" variant="outlined" />
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleEdit(node); }} color="primary">
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleDeleteClick(node); }} color="error">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      }
    >
      {node.children && node.children.length > 0
        ? node.children.map((child) => renderTreeItem(child))
        : null}
    </TreeItem>
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Projects
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={() => { fetchProjects(); fetchTreeData(); }}>
            Refresh
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleAdd}>
            Add Project
          </Button>
        </Box>
      </Box>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Project Tree View */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Project Hierarchy Tree View
        </Typography>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : treeData.length > 0 ? (
          <TreeView
            defaultCollapseIcon={<ExpandMoreIcon />}
            defaultExpandIcon={<ChevronRightIcon />}
            sx={{ flexGrow: 1, overflowY: 'auto' }}
          >
            {treeData.map((node) => renderTreeItem(node))}
          </TreeView>
        ) : (
          <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 4 }}>
            No projects found. Create your first project to get started.
          </Typography>
        )}
      </Paper>

      {/* Project Cards (Alternative View) */}
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          All Projects
        </Typography>
        <Grid container spacing={2}>
          {projects.map((project) => (
            <Grid item xs={12} sm={6} md={4} key={project.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {project.project_code}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {project.project_name}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mt: 2, mb: 2 }}>
                    <Chip label={project.status} color={getStatusColor(project.status)} size="small" />
                    <Chip label={project.priority} color={getPriorityColor(project.priority)} size="small" />
                  </Box>
                  <Typography variant="caption" display="block">
                    Tasks: {project.task_count || 0}
                  </Typography>
                  <Typography variant="caption" display="block">
                    Client: {project.client_name || 'N/A'}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                    <Button size="small" onClick={() => handleEdit(project)}>
                      Edit
                    </Button>
                    <Button size="small" color="error" onClick={() => handleDeleteClick(project)}>
                      Delete
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Project Form Dialog */}
      <ProjectForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        project={selectedProject}
        onSuccess={handleFormSuccess}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete project "{projectToDelete?.project_name}"? This will also delete all tasks associated with this project. This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProjectsPage;
