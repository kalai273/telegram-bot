/**
 * Login Component with Google OAuth2
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import {
  Box,
  Container,
  Paper,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSuccess = async (credentialResponse) => {
    setLoading(true);
    setError('');

    try {
      const result = await login(credentialResponse.credential);

      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleError = () => {
    setError('Google login failed. Please try again.');
    console.error('Google Login Failed');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={6}
          sx={{
            padding: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            borderRadius: 2,
          }}
        >
          {/* Logo/Brand */}
          <Typography
            variant="h3"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: 1,
            }}
          >
            Project Management
          </Typography>

          <Typography variant="body1" color="text.secondary" gutterBottom sx={{ marginBottom: 3 }}>
            Organize work, track progress, visualize success
          </Typography>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ width: '100%', marginBottom: 2 }}>
              {error}
            </Alert>
          )}

          {/* Google Login Button */}
          <Box sx={{ marginTop: 2, marginBottom: 2 }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', padding: 2 }}>
                <CircularProgress />
              </Box>
            ) : (
              <GoogleLogin
                onSuccess={handleSuccess}
                onError={handleError}
                useOneTap
                theme="filled_blue"
                size="large"
                text="signin_with"
                shape="rectangular"
              />
            )}
          </Box>

          {/* Features List */}
          <Box sx={{ marginTop: 3, width: '100%' }}>
            <Typography variant="body2" color="text.secondary" align="center">
              ✓ Hierarchical Project Management
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center">
              ✓ Task Dependencies & Tracking
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center">
              ✓ Team Allocation & Collaboration
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center">
              ✓ Real-time Progress Visualization
            </Typography>
          </Box>

          {/* Footer */}
          <Typography
            variant="caption"
            color="text.secondary"
            align="center"
            sx={{ marginTop: 3 }}
          >
            By signing in, you agree to our Terms of Service and Privacy Policy
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
