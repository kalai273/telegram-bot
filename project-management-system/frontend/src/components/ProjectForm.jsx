/**
 * Project Form Component (Create/Edit)
 */
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  CircularProgress,
  Alert,
} from '@mui/material';
import { projectsAPI } from '../services/api';

const ProjectForm = ({ open, onClose, project, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState({
    project_code: '',
    project_name: '',
    description: '',
    start_date: '',
    end_date: '',
    status: 'Planning',
    priority: 'Medium',
    budget: '',
    client_name: '',
    parent_project: '',
    is_active: true,
  });

  useEffect(() => {
    if (open) {
      fetchProjects();
      if (project) {
        setFormData({
          project_code: project.project_code || '',
          project_name: project.project_name || '',
          description: project.description || '',
          start_date: project.start_date || '',
          end_date: project.end_date || '',
          status: project.status || 'Planning',
          priority: project.priority || 'Medium',
          budget: project.budget || '',
          client_name: project.client_name || '',
          parent_project: project.parent_project || '',
          is_active: project.is_active !== undefined ? project.is_active : true,
        });
      } else {
        resetForm();
      }
    }
  }, [open, project]);

  const fetchProjects = async () => {
    try {
      const response = await projectsAPI.list({ is_active: true });
      setProjects(response.data.results || []);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      project_code: '',
      project_name: '',
      description: '',
      start_date: '',
      end_date: '',
      status: 'Planning',
      priority: 'Medium',
      budget: '',
      client_name: '',
      parent_project: '',
      is_active: true,
    });
    setError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Prepare data
      const data = {
        ...formData,
        parent_project: formData.parent_project || null,
        budget: formData.budget ? parseFloat(formData.budget) : null,
      };

      if (project) {
        await projectsAPI.update(project.id, data);
      } else {
        await projectsAPI.create(data);
      }

      onSuccess();
      onClose();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save project');
      console.error('Error saving project:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {project ? 'Edit Project' : 'Create New Project'}
        </DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Project Code"
                name="project_code"
                value={formData.project_code}
                onChange={handleChange}
                disabled={!!project} // Can't change code when editing
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Project Name"
                name="project_name"
                value={formData.project_name}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Start Date"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="End Date"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  label="Status"
                >
                  <MenuItem value="Planning">Planning</MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="On Hold">On Hold</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Priority</InputLabel>
                <Select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  label="Priority"
                >
                  <MenuItem value="Low">Low</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                  <MenuItem value="Critical">Critical</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Budget"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                InputProps={{
                  startAdornment: '$',
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Client Name"
                name="client_name"
                value={formData.client_name}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Parent Project</InputLabel>
                <Select
                  name="parent_project"
                  value={formData.parent_project}
                  onChange={handleChange}
                  label="Parent Project"
                >
                  <MenuItem value="">
                    <em>None (Root Project)</em>
                  </MenuItem>
                  {projects
                    .filter((p) => !project || p.id !== project.id)
                    .map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.project_code} - {p.project_name}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading && <CircularProgress size={20} />}
          >
            {project ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ProjectForm;
