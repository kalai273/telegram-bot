# Google OAuth 2.0 Setup Guide

## Complete Guide for Google SSO Implementation

This guide provides step-by-step instructions for setting up Google OAuth 2.0 authentication for the Project Management System.

---

## Phase 1: Google Cloud Console Setup

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click on the project dropdown at the top
3. Click "New Project"
4. Enter project details:
   - **Project Name**: Project Management System
   - **Organization**: (Your organization or leave blank)
5. Click "Create"
6. Wait for project creation to complete

### Step 2: Enable Google+ API

1. In your project dashboard, go to "APIs & Services" → "Library"
2. Search for "Google+ API"
3. Click on "Google+ API"
4. Click "Enable"
5. Also enable "Google Identity Services" API

### Step 3: Configure OAuth Consent Screen

1. Go to "APIs & Services" → "OAuth consent screen"
2. Select **User Type**:
   - **Internal**: For organization-only access (G Suite/Workspace)
   - **External**: For public access (recommended for development)
3. Click "Create"

4. **Fill in App Information**:
   - **App name**: Project Management System
   - **User support email**: your-email@company.com
   - **App logo**: (Optional) Upload your app logo
   - **Application home page**: http://localhost:3000
   - **Application privacy policy link**: http://localhost:3000/privacy
   - **Application terms of service link**: http://localhost:3000/terms
   - **Authorized domains**: 
     - localhost (for development)
     - your-domain.com (for production)
   - **Developer contact information**: your-email@company.com

5. Click "Save and Continue"

6. **Scopes Configuration**:
   - Click "Add or Remove Scopes"
   - Select the following scopes:
     - `userinfo.email` - View your email address
     - `userinfo.profile` - View your basic profile info
     - `openid` - Authenticate using OpenID Connect
   - Click "Update"
   - Click "Save and Continue"

7. **Test Users** (for External apps in testing):
   - Add test user emails who can access the app during development
   - Click "Add Users"
   - Enter email addresses
   - Click "Save and Continue"

8. **Review Summary**:
   - Review all settings
   - Click "Back to Dashboard"

### Step 4: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. Select **Application type**: "Web application"
4. Enter details:
   - **Name**: Project Management System Web Client
   
5. **Authorized JavaScript origins**:
   - Development: `http://localhost:3000`
   - Development: `http://127.0.0.1:3000`
   - Production: `https://your-domain.com`

6. **Authorized redirect URIs**:
   - Development: `http://localhost:3000/auth/callback`
   - Development: `http://localhost:3000`
   - Production: `https://your-domain.com/auth/callback`

7. Click "Create"

8. **Save Credentials**:
   - You'll see a popup with:
     - **Client ID**: `xxxxx.apps.googleusercontent.com`
     - **Client Secret**: `xxxxxxxxxxxxxxxxxxxxxxxx`
   - **IMPORTANT**: Copy and save these securely
   - Download JSON if needed for backend

---

## Phase 2: Backend Configuration (Django)

### Step 1: Install Required Packages

```bash
pip install google-auth==2.23.4
pip install google-auth-oauthlib==1.1.0
pip install google-auth-httplib2==0.1.1
```

### Step 2: Environment Variables Setup

Create a `.env` file in your backend directory:

```env
# Django Settings
SECRET_KEY=your-django-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database Configuration
DB_NAME=project_management
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306

# Google OAuth2 Configuration
GOOGLE_OAUTH2_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_OAUTH2_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
GOOGLE_OAUTH2_REDIRECT_URI=http://localhost:3000/auth/callback

# CORS Configuration
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# JWT Configuration
JWT_ACCESS_TOKEN_LIFETIME_HOURS=1
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7
```

### Step 3: Load Environment Variables

Install python-dotenv:
```bash
pip install python-dotenv
```

Add to `settings.py`:
```python
from dotenv import load_dotenv
load_dotenv()
```

### Step 4: Verify Settings Configuration

Ensure `settings.py` has:

```python
# Google OAuth2 Configuration
GOOGLE_OAUTH2_CLIENT_ID = os.environ.get('GOOGLE_OAUTH2_CLIENT_ID', '')
GOOGLE_OAUTH2_CLIENT_SECRET = os.environ.get('GOOGLE_OAUTH2_CLIENT_SECRET', '')
GOOGLE_OAUTH2_REDIRECT_URI = os.environ.get('GOOGLE_OAUTH2_REDIRECT_URI', 'http://localhost:3000/auth/callback')

# JWT Configuration
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
}

# CORS Configuration
CORS_ALLOWED_ORIGINS = os.environ.get(
    'CORS_ALLOWED_ORIGINS',
    'http://localhost:3000,http://127.0.0.1:3000'
).split(',')
CORS_ALLOW_CREDENTIALS = True
```

---

## Phase 3: Frontend Configuration (React)

### Step 1: Install Google OAuth Library

```bash
npm install @react-oauth/google
# or
yarn add @react-oauth/google
```

### Step 2: Environment Variables Setup

Create `.env` file in React project root:

```env
REACT_APP_API_BASE_URL=http://localhost:8000/api
REACT_APP_GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
```

### Step 3: Wrap App with GoogleOAuthProvider

In `src/index.js` or `src/App.js`:

```javascript
import { GoogleOAuthProvider } from '@react-oauth/google';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>
);
```

---

## Phase 4: Testing the Authentication Flow

### Step 1: Test Backend Endpoint

Use Postman or curl to test:

```bash
curl -X POST http://localhost:8000/api/auth/google/ \
  -H "Content-Type: application/json" \
  -d '{"token": "GOOGLE_ID_TOKEN_HERE"}'
```

Expected Response:
```json
{
  "access": "JWT_ACCESS_TOKEN",
  "refresh": "JWT_REFRESH_TOKEN",
  "user": {
    "id": 1,
    "email": "user@company.com",
    "full_name": "User Name",
    "sso_provider": "google",
    "profile_picture": "https://...",
    "is_active": true
  }
}
```

### Step 2: Test Token Refresh

```bash
curl -X POST http://localhost:8000/api/auth/token/refresh/ \
  -H "Content-Type: application/json" \
  -d '{"refresh": "JWT_REFRESH_TOKEN"}'
```

### Step 3: Test Protected Endpoint

```bash
curl -X GET http://localhost:8000/api/projects/ \
  -H "Authorization: Bearer JWT_ACCESS_TOKEN"
```

---

## Authentication Flow Diagram

```
┌─────────────┐                                ┌─────────────┐
│   Browser   │                                │   Google    │
│  (React)    │                                │   OAuth     │
└──────┬──────┘                                └──────┬──────┘
       │                                               │
       │  1. Click "Login with Google"                │
       │────────────────────────────────────────────► │
       │                                               │
       │  2. User authenticates with Google           │
       │ ◄────────────────────────────────────────────│
       │                                               │
       │  3. Receive Google ID Token                  │
       │ ◄────────────────────────────────────────────│
       │                                               │
       │                                    ┌──────────────────┐
       │  4. POST /api/auth/google/         │   Django Backend │
       │    with Google ID Token            │                  │
       │────────────────────────────────────►                  │
       │                                     │  5. Verify Token │
       │                                     │     with Google  │
       │                                     │                  │
       │                                     │  6. Get/Create   │
       │                                     │     User Record  │
       │                                     │                  │
       │  7. Receive JWT Tokens              │  8. Generate JWT │
       │    (access + refresh)               │     Tokens       │
       │ ◄───────────────────────────────────                  │
       │                                     └──────────────────┘
       │  9. Store tokens in localStorage
       │
       │  10. Access protected routes
       │      with Authorization: Bearer {token}
       │
```

---

## Security Best Practices

### 1. Token Storage
- **Frontend**: Store JWT tokens in localStorage or secure cookies
- **Never** expose tokens in URL parameters or browser history
- Clear tokens on logout

### 2. Token Expiration
- Access tokens expire in 1 hour (short-lived)
- Refresh tokens expire in 7 days (longer-lived)
- Implement automatic token refresh before expiration

### 3. HTTPS in Production
- **Always** use HTTPS in production
- Update redirect URIs to use `https://`
- Enable secure cookie flags

### 4. Environment Variables
- **Never** commit `.env` files to version control
- Add `.env` to `.gitignore`
- Use different credentials for development and production

### 5. Client Secret Protection
- Client secret is only used in backend
- **Never** expose client secret in frontend code
- Use environment variables for all sensitive data

### 6. CORS Configuration
- Restrict CORS origins to trusted domains only
- In production, replace `*` with specific domain

### 7. Rate Limiting
- Implement rate limiting on authentication endpoints
- Prevent brute force attacks

---

## Troubleshooting

### Error: "Invalid token"

**Cause**: Google token is expired or invalid

**Solution**:
1. Ensure Google token is fresh (expires in 60 seconds)
2. Verify CLIENT_ID matches in backend and frontend
3. Check token format (should be JWT)

### Error: "Email not provided by Google"

**Cause**: Email scope not requested

**Solution**:
1. Add `email` scope in OAuth consent screen
2. Request `email` scope in frontend Google login

### Error: "CORS policy error"

**Cause**: CORS not configured properly

**Solution**:
1. Add frontend URL to `CORS_ALLOWED_ORIGINS` in Django settings
2. Ensure `django-cors-headers` is installed and configured
3. Verify middleware order in settings

### Error: "Unauthorized" (401)

**Cause**: JWT token missing or invalid

**Solution**:
1. Verify token is included in Authorization header
2. Check token format: `Bearer {token}`
3. Ensure token hasn't expired
4. Try refreshing token

### Error: "redirect_uri_mismatch"

**Cause**: Redirect URI doesn't match Google Console configuration

**Solution**:
1. Add exact redirect URI to Google Console
2. Include both `http://localhost:3000` and `http://localhost:3000/auth/callback`
3. Check for trailing slashes (must match exactly)

---

## Production Deployment Checklist

- [ ] Update redirect URIs with production domain
- [ ] Enable HTTPS
- [ ] Use production Google OAuth credentials
- [ ] Set `DEBUG=False` in Django
- [ ] Configure proper CORS origins
- [ ] Set up secure secret key
- [ ] Enable HSTS headers
- [ ] Configure secure cookie settings
- [ ] Set up proper logging
- [ ] Implement rate limiting
- [ ] Set up monitoring and alerts
- [ ] Review and restrict OAuth scopes
- [ ] Verify all environment variables
- [ ] Test complete authentication flow
- [ ] Set up token refresh mechanism
- [ ] Configure session timeout

---

## Additional Resources

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Django REST Framework JWT](https://django-rest-framework-simplejwt.readthedocs.io/)
- [React OAuth Google Library](https://www.npmjs.com/package/@react-oauth/google)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

---

## Support

For issues or questions:
1. Check troubleshooting section above
2. Review Google Cloud Console configuration
3. Verify environment variables
4. Check Django logs for detailed errors
5. Review browser console for frontend errors
