/**
 * Task Form Component (Create/Edit)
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
  Autocomplete,
} from '@mui/material';
import { projectsAPI, teamMembersAPI, tasksAPI } from '../services/api';

const TaskForm = ({ open, onClose, task, onSuccess, defaultProjectId = null }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [formData, setFormData] = useState({
    task_code: '',
    task_name: '',
    description: '',
    project: defaultProjectId || '',
    assigned_to: '',
    parent_task: '',
    priority: 'Medium',
    status: 'To Do',
    start_date: '',
    due_date: '',
    completion_date: '',
    estimated_hours: '',
    actual_hours: '',
  });

  useEffect(() => {
    if (open) {
      fetchProjects();
      fetchTeamMembers();
      fetchTasks();
      if (task) {
        setFormData({
          task_code: task.task_code || '',
          task_name: task.task_name || '',
          description: task.description || '',
          project: task.project || defaultProjectId || '',
          assigned_to: task.assigned_to || '',
          parent_task: task.parent_task || '',
          priority: task.priority || 'Medium',
          status: task.status || 'To Do',
          start_date: task.start_date || '',
          due_date: task.due_date || '',
          completion_date: task.completion_date || '',
          estimated_hours: task.estimated_hours || '',
          actual_hours: task.actual_hours || '',
        });
      } else {
        resetForm();
      }
    }
  }, [open, task, defaultProjectId]);

  const fetchProjects = async () => {
    try {
      const response = await projectsAPI.list({ is_active: true });
      setProjects(response.data.results || []);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    }
  };

  const fetchTeamMembers = async () => {
    try {
      const response = await teamMembersAPI.list({ is_active: true });
      setTeamMembers(response.data.results || []);
    } catch (err) {
      console.error('Failed to fetch team members:', err);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await tasksAPI.list();
      setTasks(response.data.results || []);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      task_code: '',
      task_name: '',
      description: '',
      project: defaultProjectId || '',
      assigned_to: '',
      parent_task: '',
      priority: 'Medium',
      status: 'To Do',
      start_date: '',
      due_date: '',
      completion_date: '',
      estimated_hours: '',
      actual_hours: '',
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
        assigned_to: formData.assigned_to || null,
        parent_task: formData.parent_task || null,
        estimated_hours: formData.estimated_hours ? parseFloat(formData.estimated_hours) : null,
        actual_hours: formData.actual_hours ? parseFloat(formData.actual_hours) : null,
        completion_date: formData.completion_date || null,
      };

      if (task) {
        await tasksAPI.update(task.id, data);
      } else {
        await tasksAPI.create(data);
      }

      onSuccess();
      onClose();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save task');
      console.error('Error saving task:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{task ? 'Edit Task' : 'Create New Task'}</DialogTitle>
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
                label="Task Code"
                name="task_code"
                value={formData.task_code}
                onChange={handleChange}
                disabled={!!task}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Task Name"
                name="task_name"
                value={formData.task_name}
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
              <FormControl fullWidth required>
                <InputLabel>Project</InputLabel>
                <Select
                  name="project"
                  value={formData.project}
                  onChange={handleChange}
                  label="Project"
                >
                  {projects.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.project_code} - {p.project_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Assigned To</InputLabel>
                <Select
                  name="assigned_to"
                  value={formData.assigned_to}
                  onChange={handleChange}
                  label="Assigned To"
                >
                  <MenuItem value="">
                    <em>Unassigned</em>
                  </MenuItem>
                  {teamMembers.map((tm) => (
                    <MenuItem key={tm.id} value={tm.id}>
                      {tm.full_name} ({tm.designation})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Parent Task</InputLabel>
                <Select
                  name="parent_task"
                  value={formData.parent_task}
                  onChange={handleChange}
                  label="Parent Task"
                >
                  <MenuItem value="">
                    <em>None (Independent Task)</em>
                  </MenuItem>
                  {tasks
                    .filter((t) => !task || t.id !== task.id)
                    .map((t) => (
                      <MenuItem key={t.id} value={t.id}>
                        {t.task_code} - {t.task_name}
                      </MenuItem>
                    ))}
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
              <FormControl fullWidth required>
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  label="Status"
                >
                  <MenuItem value="To Do">To Do</MenuItem>
                  <MenuItem value="In Progress">In Progress</MenuItem>
                  <MenuItem value="In Review">In Review</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Blocked">Blocked</MenuItem>
                </Select>
              </FormControl>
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
                label="Due Date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="date"
                label="Completion Date"
                name="completion_date"
                value={formData.completion_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Estimated Hours"
                name="estimated_hours"
                value={formData.estimated_hours}
                onChange={handleChange}
                inputProps={{ step: '0.5', min: '0' }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Actual Hours"
                name="actual_hours"
                value={formData.actual_hours}
                onChange={handleChange}
                inputProps={{ step: '0.5', min: '0' }}
              />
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
            {task ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default TaskForm;
