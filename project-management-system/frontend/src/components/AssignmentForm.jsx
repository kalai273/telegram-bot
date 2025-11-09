/**
 * Project Assignment Form Component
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
  FormControlLabel,
  Checkbox,
  Slider,
  Typography,
} from '@mui/material';
import { assignmentsAPI, projectsAPI, teamMembersAPI } from '../services/api';

const AssignmentForm = ({ open, onClose, assignment, onSuccess, defaultProjectId = null }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [formData, setFormData] = useState({
    project: defaultProjectId || '',
    team_member: '',
    role: '',
    assigned_date: new Date().toISOString().split('T')[0],
    allocation_percentage: 100,
    is_active: true,
  });

  useEffect(() => {
    if (open) {
      fetchProjects();
      fetchTeamMembers();
      if (assignment) {
        setFormData({
          project: assignment.project || defaultProjectId || '',
          team_member: assignment.team_member || '',
          role: assignment.role || '',
          assigned_date: assignment.assigned_date || '',
          allocation_percentage: assignment.allocation_percentage || 100,
          is_active: assignment.is_active !== undefined ? assignment.is_active : true,
        });
      } else {
        resetForm();
      }
    }
  }, [open, assignment, defaultProjectId]);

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

  const resetForm = () => {
    setFormData({
      project: defaultProjectId || '',
      team_member: '',
      role: '',
      assigned_date: new Date().toISOString().split('T')[0],
      allocation_percentage: 100,
      is_active: true,
    });
    setError('');
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSliderChange = (event, newValue) => {
    setFormData((prev) => ({
      ...prev,
      allocation_percentage: newValue,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = {
        ...formData,
        allocation_percentage: parseFloat(formData.allocation_percentage),
      };

      if (assignment) {
        await assignmentsAPI.update(assignment.id, data);
      } else {
        await assignmentsAPI.create(data);
      }

      onSuccess();
      onClose();
      resetForm();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save assignment');
      console.error('Error saving assignment:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {assignment ? 'Edit Assignment' : 'Assign Team Member to Project'}
        </DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Project</InputLabel>
                <Select
                  name="project"
                  value={formData.project}
                  onChange={handleChange}
                  label="Project"
                  disabled={!!defaultProjectId}
                >
                  {projects.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.project_code} - {p.project_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Team Member</InputLabel>
                <Select
                  name="team_member"
                  value={formData.team_member}
                  onChange={handleChange}
                  label="Team Member"
                >
                  {teamMembers.map((tm) => (
                    <MenuItem key={tm.id} value={tm.id}>
                      {tm.full_name} - {tm.designation}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="Role in Project"
                name="role"
                value={formData.role}
                onChange={handleChange}
                placeholder="e.g., Project Manager, Developer, QA Lead"
                helperText="Specify the team member's role in this project"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                type="date"
                label="Assignment Date"
                name="assigned_date"
                value={formData.assigned_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography gutterBottom>
                Allocation Percentage: {formData.allocation_percentage}%
              </Typography>
              <Slider
                value={formData.allocation_percentage}
                onChange={handleSliderChange}
                aria-labelledby="allocation-slider"
                valueLabelDisplay="auto"
                step={5}
                marks
                min={0}
                max={100}
              />
              <Typography variant="caption" color="text.secondary">
                Percentage of time allocated to this project
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.is_active}
                    onChange={handleChange}
                    name="is_active"
                  />
                }
                label="Active Assignment"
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
            {assignment ? 'Update' : 'Assign'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AssignmentForm;
