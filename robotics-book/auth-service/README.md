# Authentication Service - Robotics Book

Node.js authentication microservice using Hono.js and better-auth for the Robotics Book project.

## Features

- **User Signup**: Create new accounts with email and password
- **User Signin**: Authenticate with JWT tokens
- **User Profiles**: Get and update user profile information
- **Background Questions**: Collect user background for personalization
- **JWT Tokens**: Secure token-based authentication
- **CORS Support**: Cross-origin request handling
- **Database**: PostgreSQL integration with connection pooling

## Tech Stack

- **Runtime**: Node.js 20+
- **Framework**: Hono.js 4.0
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Authentication**: JWT (jose)
- **Password Hashing**: bcrypt
- **Validation**: Zod schemas

## Installation

### Prerequisites

- Node.js 20+ installed
- PostgreSQL 14+ running
- Docker (optional, for containerized setup)

### Local Setup

```bash
# 1. Clone and navigate to auth-service
cd auth-service

# 2. Install dependencies
npm install

# 3. Create .env file
cp .env.example .env

# 4. Update .env with your database URL
# DATABASE_URL=postgresql://robotics:roboticsbook@localhost:5432/robotics_book

# 5. Start development server
npm run dev

# Server runs on http://localhost:3001
```

### Docker Setup

```bash
# Build image
docker build -t robotics-book-auth .

# Run container
docker run -p 3001:3001 \
  -e DATABASE_URL="postgresql://robotics:roboticsbook@postgres:5432/robotics_book" \
  -e JWT_SECRET="your-secret-key" \
  robotics-book-auth
```

### With Docker Compose

```bash
# From root directory
cd infrastructure
docker-compose up auth-service

# Service runs on http://localhost:3001
```

## API Endpoints

### Authentication

#### POST /auth/signup
Create a new user account.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe"
}
```

**Response** (201):
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  },
  "token": "jwt-token",
  "session": {
    "expiresAt": "2024-01-01T12:30:00.000Z"
  }
}
```

#### POST /auth/signin
Login with email and password.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response** (200):
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "software_level": "beginner",
    "robotics_experience": "none",
    "learning_style": "hands-on",
    "preferred_language": "english"
  },
  "token": "jwt-token",
  "session": {
    "expiresAt": "2024-01-01T12:30:00.000Z"
  }
}
```

#### POST /auth/signout
Logout (requires authentication).

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### GET /auth/verify
Verify JWT token (requires authentication).

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "valid": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "software_level": "beginner",
    "robotics_experience": "none",
    "learning_style": "hands-on",
    "preferred_language": "english"
  }
}
```

### User Profile

#### GET /auth/profile
Get current user profile (requires authentication).

**Headers**:
```
Authorization: Bearer <token>
```

**Response** (200):
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "software_level": "beginner",
    "robotics_experience": "none",
    "learning_style": "hands-on",
    "preferred_language": "english",
    "created_at": "2024-01-01T10:00:00.000Z",
    "updated_at": "2024-01-01T10:00:00.000Z"
  }
}
```

#### PATCH /auth/profile/background
Update user background information (requires authentication).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request**:
```json
{
  "software_level": "intermediate",
  "robotics_experience": "some",
  "learning_style": "project-based",
  "preferred_language": "urdu"
}
```

**Response** (200):
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "software_level": "intermediate",
    "robotics_experience": "some",
    "learning_style": "project-based",
    "preferred_language": "urdu"
  }
}
```

#### PATCH /auth/profile
Update user profile (requires authentication).

**Headers**:
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request**:
```json
{
  "name": "Jane Doe",
  "preferred_language": "english"
}
```

**Response** (200):
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Jane Doe"
  }
}
```

### Health Check

#### GET /health
Check service health.

**Response** (200):
```json
{
  "status": "healthy",
  "service": "robotics-book-auth",
  "version": "1.0.0",
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

## Testing

### Manual Testing with curl

```bash
# Sign up
curl -X POST http://localhost:3001/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234!",
    "name": "Test User"
  }'

# Sign in
curl -X POST http://localhost:3001/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234!"
  }'

# Get profile (replace TOKEN with actual token)
curl -X GET http://localhost:3001/auth/profile \
  -H "Authorization: Bearer TOKEN"

# Update background
curl -X PATCH http://localhost:3001/auth/profile/background \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "software_level": "intermediate",
    "robotics_experience": "some",
    "learning_style": "hands-on",
    "preferred_language": "english"
  }'
```

### Using Postman

1. Import `auth-service.postman_collection.json` (if available)
2. Update environment variables for `BASE_URL` and `TOKEN`
3. Run requests from collection

## Environment Variables

```env
# Server
NODE_ENV=development                    # development | production
PORT=3001                               # Server port
HOST=0.0.0.0                            # Server host

# Database
DATABASE_URL=postgresql://user:pass@host:5432/db

# JWT
JWT_SECRET=dev-secret-key-change-in-prod-with-32-chars
JWT_EXPIRES_IN=30m                      # Token expiration time

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8000

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@roboticsbook.local
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "Invalid email address"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Invalid email or password"
}
```

### 409 Conflict
```json
{
  "success": false,
  "error": "User with this email already exists"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error"
}
```

## Database Schema

### users table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  software_level VARCHAR(50),
  robotics_experience VARCHAR(50),
  learning_style VARCHAR(50),
  preferred_language VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### sessions table
```sql
CREATE TABLE sessions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Security

- **Passwords**: Hashed with bcrypt (10 rounds)
- **Tokens**: Signed JWT with HS256 algorithm
- **CORS**: Whitelist approved origins only
- **Validation**: Zod schemas for input validation
- **HTTPS**: Recommended in production
- **Headers**: Security headers configured

## Performance

- **Connection Pooling**: PostgreSQL pool with max 20 connections
- **Token Caching**: Implement in FastAPI backend
- **Database Indexes**: Created on frequently queried fields
- **Response Time**: <100ms for most endpoints

## Monitoring

### Logs
- Request logging with method and path
- Error logging with stack traces
- Database connection logging

### Metrics
- Monitor JWT token generation rate
- Track failed login attempts
- Monitor database connection pool usage

## Deployment

### Railway.app
```bash
# Set environment variables in Railway dashboard
# DATABASE_URL, JWT_SECRET, etc.

# Deploy from repository
git push heroku main
```

### Docker Compose (Development)
```bash
cd infrastructure
docker-compose up auth-service
```

### Production Checklist
- [ ] Set strong JWT_SECRET (32+ characters, random)
- [ ] Enable HTTPS for all requests
- [ ] Configure ALLOWED_ORIGINS for production domains
- [ ] Set up database backups
- [ ] Enable monitoring and alerting
- [ ] Set up logging (e.g., with Datadog/New Relic)
- [ ] Configure rate limiting
- [ ] Set up email verification (optional)
- [ ] Enable 2FA (optional, via better-auth)

## Future Enhancements

1. **OAuth Integration**: GitHub, Google signup
2. **Email Verification**: Send verification emails on signup
3. **Password Reset**: Reset password via email link
4. **Two-Factor Authentication**: TOTP/SMS options
5. **Rate Limiting**: Prevent brute force attacks
6. **Audit Logging**: Track all auth events
7. **Session Management**: Multiple sessions per user

## Troubleshooting

### Database Connection Error
```
Error: Database connection refused
```
- Check DATABASE_URL is correct
- Verify PostgreSQL is running
- Check network connectivity

### Invalid Token Error
```
Error: Invalid or expired token
```
- Token may have expired (30 min default)
- Secret key mismatch between services
- Check JWT_SECRET is same in auth service and FastAPI

### CORS Error
```
Error: CORS policy: No 'Access-Control-Allow-Origin' header
```
- Check ALLOWED_ORIGINS includes your frontend URL
- Restart service after changing ALLOWED_ORIGINS

## Support

For issues or questions:
1. Check logs: `npm run dev` for detailed output
2. Verify environment variables
3. Test endpoints with curl/Postman
4. Review error messages

## License

MIT

---

**Part of the Robotics Book project** 🤖📚
