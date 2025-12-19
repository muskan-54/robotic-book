# Integration of Better Auth into Main Server

## Summary

The separate **auth-service** (Hono.js on port 3000) has been successfully integrated into the main application server. The new unified server runs on **port 3000** and serves:

- 📖 **Docusaurus static content** (frontend docs) at `/`
- 🔐 **Authentication API** at `/api/auth/*`
- 🏥 **Health checks** at `/health` and `/api/v1`
- 💬 **Chatbot API** continues on port 8000 (separate service)

## Changes Made

### 1. **New Backend Directory Structure**
```
robotics-book/
├── backend/                    # NEW: Unified Node.js backend
│   ├── server.ts               # Express server (port 3000)
│   ├── auth.ts                 # Auth business logic
│   ├── tsconfig.json           # TypeScript config for backend
│   ├── lib/
│   │   ├── db-sqlite.ts        # SQLite connection & queries
│   │   └── jwt.ts              # JWT token generation/verification
│   ├── middleware/
│   │   └── auth.middleware.ts  # Bearer token extraction
│   ├── schemas/
│   │   └── user.schema.ts      # Zod validation schemas
│   └── routes/
│       ├── auth.routes.ts      # Authentication endpoints
│       └── user.routes.ts      # User profile endpoints
├── Dockerfile                  # NEW: Multi-stage Docker build
└── .env                        # NEW: Unified environment config
```

### 2. **Updated Root Configuration**

#### `package.json` - New Scripts
```json
{
  "scripts": {
    "dev": "tsx watch backend/server.ts",          // Run unified server with hot reload
    "dev:docs": "docusaurus start",                // Alternative: run just docs dev server
    "start": "npm run build && node backend/dist/server.js",
    "build": "npm run build:docs && npm run build:backend",
    "build:docs": "docusaurus build",              // Build static Docusaurus site
    "build:backend": "tsc --project backend/tsconfig.json"  // Compile TypeScript backend
  }
}
```

#### `package.json` - New Dependencies
- `express` - HTTP server framework
- `better-sqlite3` - SQLite database
- `dotenv` - Environment variable loading
- `bcryptjs` - Password hashing
- `uuid` - User ID generation
- `jose` - JWT operations
- `zod` - Input validation

#### `.env` - Unified Configuration
```env
PORT=3000
HOST=0.0.0.0
NODE_ENV=development
DATABASE_URL=sqlite:///robotics_book.db
JWT_SECRET=<your-secret-key>
JWT_EXPIRES_IN=30m
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8000
```

### 3. **Server Architecture**

#### Old Setup (Multiple Ports)
```
Docusaurus (port 3000)
    ↓
Auth Service (port 3000) ← CONFLICT!
    ↓
ChatBot Backend (port 8000)
```

#### New Setup (Unified)
```
http://localhost:3000/
├── Static Docusaurus content (served by Express)
├── /api/auth/*           → Auth routes
├── /health               → Health check
└── /api/v1               → API documentation

http://localhost:8000/
└── ChatBot API (separate, unchanged)
```

### 4. **API Routes**

All authentication routes are now under `/api/auth/*`:

```
POST   /api/auth/signup                 # Register new user
POST   /api/auth/signin                 # Login
POST   /api/auth/signout                # Logout
GET    /api/auth/verify                 # Verify token
GET    /api/auth/profile                # Get user profile
PATCH  /api/auth/profile                # Update profile
PATCH  /api/auth/profile/background     # Update background info
```

### 5. **Database**

- **Type**: SQLite (better-sqlite3)
- **Location**: `robotics_book.db` (same as before)
- **Tables**: `users`, `sessions`
- **No migration needed**: Existing database structure is preserved

### 6. **Docker Setup**

#### New Multi-Stage Dockerfile
1. **Build stage**: Builds Docusaurus and TypeScript backend
2. **Runtime stage**: Runs unified Node.js server serving static files + API

#### Updated `docker-compose.yml`
- **New service**: `app` - Unified server on port 3000
- **Unchanged**: `postgres`, `qdrant`, `pgadmin`, `fastapi` (chatbot on port 8000)
- **Removed**: Separate auth service (no longer needed)

### 7. **Removed Files**

The following directory and files are **no longer used** and can be deleted:

```
auth-service/                   # Entire directory (now integrated)
├── src/                        # Code now in backend/
├── package.json                # Merged into root package.json
├── tsconfig.json               # Moved to backend/tsconfig.json
├── .env                        # Merged into root .env
├── .env.example                # Moved to root .env example
├── Dockerfile                  # Replaced with root Dockerfile
├── .dockerignore                # Not needed
└── .gitignore                  # Not needed
```

## Migration Steps

### For Local Development

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Build Docusaurus static site**:
   ```bash
   npm run build:docs
   ```

3. **Run the unified server**:
   ```bash
   npm run dev
   ```
   Server runs on http://localhost:3000

4. **Test authentication**:
   ```bash
   # Signup
   curl -X POST http://localhost:3000/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"Password123","name":"Test User"}'

   # Signin
   curl -X POST http://localhost:3000/api/auth/signin \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"Password123"}'
   ```

5. **Update client-side code** (if needed):
   - Change auth API calls from `http://localhost:3000` (separate server) to `/api/auth/*` (relative paths)
   - Or use `http://localhost:3000/api/auth/*` if absolute paths are needed

### For Docker Deployment

1. **Build and run**:
   ```bash
   docker-compose -f infrastructure/docker-compose.yml up --build
   ```

2. **Access the app**:
   - Main app: http://localhost:3000
   - Chatbot API: http://localhost:8000
   - Health check: http://localhost:3000/health

### Cleanup (Optional)

1. **Delete the old auth-service directory**:
   ```bash
   rm -rf auth-service/
   ```

2. **Update any deployment scripts** that referenced the separate auth service

3. **Update CI/CD pipelines** to build the unified app instead of separate services

## Configuration Changes

### Environment Variables

**Old** (auth-service/.env):
```
PORT=3000
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=...
JWT_SECRET=...
```

**New** (root .env):
```
PORT=3000
JWT_SECRET=...
DATABASE_URL=sqlite:///robotics_book.db
```

Note: `BETTER_AUTH_URL` and `BETTER_AUTH_SECRET` are no longer needed. We're using basic JWT instead of Better Auth's full framework.

### Client-Side Configuration

**Old**:
```javascript
const AUTH_URL = 'http://localhost:3000';  // Separate server
```

**New** (recommended):
```javascript
const AUTH_URL = '/api/auth';  // Relative path, same server
// or
const AUTH_URL = 'http://localhost:3000/api/auth';  // Absolute path
```

## Verification Checklist

- [ ] `npm install` completes successfully
- [ ] `npm run build` builds without errors
- [ ] `npm run dev` starts server on port 3000
- [ ] Health check responds: `curl http://localhost:3000/health`
- [ ] API docs respond: `curl http://localhost:3000/api/v1`
- [ ] Can signup: `curl -X POST http://localhost:3000/api/auth/signup ...`
- [ ] Can signin: `curl -X POST http://localhost:3000/api/auth/signin ...`
- [ ] Static files serve: `curl http://localhost:3000`
- [ ] No port 3000 conflicts (only one `listen()` call)
- [ ] Database file exists: `robotics_book.db`

## Benefits

✅ **Single Server**: Easier deployment, fewer processes to manage
✅ **No Port Conflicts**: Frontend and auth on same port
✅ **Cleaner Architecture**: All Node.js code in one backend directory
✅ **Faster Development**: Single dev server instead of managing multiple
✅ **Reduced Docker Complexity**: Fewer containers, simpler orchestration
✅ **Same Database**: No data migration, existing tables work as-is

## Troubleshooting

### Auth routes not found
- Ensure Docusaurus is built: `npm run build:docs`
- Check port 3000 is not already in use
- Verify Express server is running

### Database errors
- Check SQLite file path in `.env`: `DATABASE_URL=sqlite:///robotics_book.db`
- Ensure database file is writable
- Run database initialization on first start

### CORS issues
- Update `ALLOWED_ORIGINS` in `.env` if accessing from different origin
- Default: `http://localhost:3000,http://localhost:8000`

### Missing static files
- Run `npm run build:docs` before starting server
- Check `build/` directory exists
- Verify Express is serving static files correctly

## Support

For questions or issues with the migration:
1. Check this file first
2. Review `backend/server.ts` for server configuration
3. Check `.env` for environment variables
4. Verify all dependencies installed: `npm list`
