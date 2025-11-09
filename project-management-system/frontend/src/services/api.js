/**
 * API Service with Axios Configuration
 * Handles all HTTP requests with automatic JWT token injection
 */
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add JWT token to all requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle token refresh and errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 error and we haven't tried refreshing yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Attempt to refresh the token
        const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
          refresh: refreshToken,
        });

        const { access, refresh } = response.data;
        
        // Store new tokens
        localStorage.setItem('access_token', access);
        if (refresh) {
          localStorage.setItem('refresh_token', refresh);
        }

        // Retry the original request with new token
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API Methods

// Authentication
export const authAPI = {
  googleLogin: (token) => api.post('/auth/google/', { token }),
  refreshToken: (refreshToken) => api.post('/auth/token/refresh/', { refresh: refreshToken }),
  getCurrentUser: () => api.get('/auth/user/'),
};

// Projects
export const projectsAPI = {
  list: (params) => api.get('/projects/', { params }),
  create: (data) => api.post('/projects/', data),
  get: (id) => api.get(`/projects/${id}/`),
  update: (id, data) => api.put(`/projects/${id}/`, data),
  partialUpdate: (id, data) => api.patch(`/projects/${id}/`, data),
  delete: (id) => api.delete(`/projects/${id}/`),
  getTree: () => api.get('/projects/tree/'),
  getAssignments: (id) => api.get(`/projects/${id}/assignments/`),
  getTasks: (id) => api.get(`/projects/${id}/tasks/`),
};

// Tasks
export const tasksAPI = {
  list: (params) => api.get('/tasks/', { params }),
  create: (data) => api.post('/tasks/', data),
  get: (id) => api.get(`/tasks/${id}/`),
  update: (id, data) => api.put(`/tasks/${id}/`, data),
  partialUpdate: (id, data) => api.patch(`/tasks/${id}/`, data),
  delete: (id) => api.delete(`/tasks/${id}/`),
  getDependencies: (projectId) => api.get('/tasks/dependencies/', { params: { project: projectId } }),
  complete: (id) => api.post(`/tasks/${id}/complete/`),
};

// Team Members
export const teamMembersAPI = {
  list: (params) => api.get('/team-members/', { params }),
  create: (data) => api.post('/team-members/', data),
  get: (id) => api.get(`/team-members/${id}/`),
  update: (id, data) => api.put(`/team-members/${id}/`, data),
  partialUpdate: (id, data) => api.patch(`/team-members/${id}/`, data),
  delete: (id) => api.delete(`/team-members/${id}/`),
  getAssignments: (id) => api.get(`/team-members/${id}/assignments/`),
  getTasks: (id) => api.get(`/team-members/${id}/tasks/`),
};

// Assignments
export const assignmentsAPI = {
  list: (params) => api.get('/assignments/', { params }),
  create: (data) => api.post('/assignments/', data),
  get: (id) => api.get(`/assignments/${id}/`),
  update: (id, data) => api.put(`/assignments/${id}/`, data),
  partialUpdate: (id, data) => api.patch(`/assignments/${id}/`, data),
  delete: (id) => api.delete(`/assignments/${id}/`),
};

// Task Details View
export const taskDetailsAPI = {
  list: (params) => api.get('/task-details/', { params }),
};

// Dashboard
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats/'),
};

export default api;
