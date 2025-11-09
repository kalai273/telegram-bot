/**
 * Reports Page with Task Details View
 */
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  MenuItem,
  Grid,
  Chip,
  Button,
  Alert,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Refresh as RefreshIcon, Download as DownloadIcon } from '@mui/icons-material';
import { taskDetailsAPI } from '../services/api';

const ReportsPage = () => {
  const [taskDetails, setTaskDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(100);
  const [error, setError] = useState('');

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [overdueFilter, setOverdueFilter] = useState('');

  useEffect(() => {
    fetchTaskDetails();
  }, [page, pageSize]);

  const fetchTaskDetails = async () => {
    setLoading(true);
    try {
      const params = {
        limit: pageSize,
        offset: page * pageSize,
      };

      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (searchQuery) params.search = searchQuery;
      if (overdueFilter) params.is_overdue = overdueFilter;

      const response = await taskDetailsAPI.list(params);
      setTaskDetails(response.data.results || []);
      setTotalCount(response.data.count || 0);
      setError('');
    } catch (err) {
      setError('Failed to fetch task details');
      console.error('Error fetching task details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = () => {
    setPage(0);
    fetchTaskDetails();
  };

  const getStatusColor = (status) => {
    const colors = {
      'To Do': 'default',
      'In Progress': 'primary',
      'In Review': 'info',
      'Completed': 'success',
      'Blocked': 'error',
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

  const columns = [
    {
      field: 'task_code',
      headerName: 'Task Code',
      width: 120,
    },
    {
      field: 'task_name',
      headerName: 'Task Name',
      width: 200,
    },
    {
      field: 'project_name',
      headerName: 'Project',
      width: 180,
    },
    {
      field: 'assignee_full_name',
      headerName: 'Assigned To',
      width: 150,
      renderCell: (params) => params.value || '-',
    },
    {
      field: 'assignee_designation',
      headerName: 'Designation',
      width: 150,
    },
    {
      field: 'task_priority',
      headerName: 'Priority',
      width: 100,
      renderCell: (params) => (
        <Chip label={params.value} color={getPriorityColor(params.value)} size="small" />
      ),
    },
    {
      field: 'task_status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip label={params.value} color={getStatusColor(params.value)} size="small" />
      ),
    },
    {
      field: 'task_due_date',
      headerName: 'Due Date',
      width: 120,
    },
    {
      field: 'is_overdue',
      headerName: 'Overdue',
      width: 100,
      renderCell: (params) =>
        params.value === 'Overdue' ? <Chip label="Yes" color="error" size="small" /> : null,
    },
    {
      field: 'estimated_hours',
      headerName: 'Est. Hours',
      width: 100,
      type: 'number',
    },
    {
      field: 'actual_hours',
      headerName: 'Actual Hours',
      width: 100,
      type: 'number',
    },
    {
      field: 'progress_percentage',
      headerName: 'Progress',
      width: 100,
      renderCell: (params) => `${params.value}%`,
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Task Reports
        </Typography>
      </Box>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Filters
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              size="small"
              label="Search"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleApplyFilters()}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField
              fullWidth
              size="small"
              select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="To Do">To Do</MenuItem>
              <MenuItem value="In Progress">In Progress</MenuItem>
              <MenuItem value="In Review">In Review</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
              <MenuItem value="Blocked">Blocked</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField
              fullWidth
              size="small"
              select
              label="Priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Low">Low</MenuItem>
              <MenuItem value="Medium">Medium</MenuItem>
              <MenuItem value="High">High</MenuItem>
              <MenuItem value="Critical">Critical</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={2}>
            <TextField
              fullWidth
              size="small"
              select
              label="Overdue"
              value={overdueFilter}
              onChange={(e) => setOverdueFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Overdue">Overdue</MenuItem>
              <MenuItem value="No">Not Overdue</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleApplyFilters}
              startIcon={<RefreshIcon />}
            >
              Apply Filters
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Summary Stats */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6" gutterBottom>
          Summary
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={3}>
            <Typography variant="body2" color="text.secondary">
              Total Tasks
            </Typography>
            <Typography variant="h5">{totalCount}</Typography>
          </Grid>
          <Grid item xs={12} sm={3}>
            <Typography variant="body2" color="text.secondary">
              Current Page
            </Typography>
            <Typography variant="h5">
              {page + 1} of {Math.ceil(totalCount / pageSize)}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Data Source
            </Typography>
            <Typography variant="body2">
              This report uses the vw_task_details database view with denormalized data from tasks,
              projects, and team members tables.
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Data Grid */}
      <Paper sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={taskDetails}
          columns={columns}
          rowCount={totalCount}
          loading={loading}
          pageSizeOptions={[50, 100, 200]}
          paginationModel={{ page, pageSize }}
          paginationMode="server"
          onPaginationModelChange={(model) => {
            setPage(model.page);
            setPageSize(model.pageSize);
          }}
          getRowId={(row) => row.task_id}
          disableRowSelectionOnClick
        />
      </Paper>
    </Box>
  );
};

export default ReportsPage;
