# Authentication Setup and Testing Guide

## Understanding the Architecture

Your robotics book has **TWO SERVERS** that work together:

### Server 1: Backend (Auth API)
- **File**: `backend/server.ts`
- **Port**: 3000
- **Job**:
  - Handle user signup/signin/signout
  - Validate JWT tokens
  - Manage user sessions in SQLite database
  - Serve static Docusaurus files

### Server 2: Frontend (Docusaurus)
- **File**: Built from `src/` folder via Docusaurus
- **Port**: 3000 (same as backend) OR different port during dev
- **Job**:
  - Display course pages
  - Show login form
  - Protect `/docs/*` pages by checking for valid token

## How They Communicate

```
Browser
  ↓
[Frontend - Docusaurus Page]
  ↓ (makes API calls)
[Backend - Express Server on port 3000]
  ↓ (validates token)
[SQLite Database - robotics_book.db]
```

## Step-by-Step Setup

### Step 1: Install Dependencies
```bash
npm install
# This installs everything for both frontend AND backend
```

### Step 2: Start the Backend Server
Open a terminal and run:
```bash
npm run dev
```

Expected output:
```
Server running at http://0.0.0.0:3000
Database initialized
Auth routes ready
User routes ready
```

**Keep this terminal open!** The backend must keep running.

### Step 3: In a New Terminal, Start the Frontend
```bash
npm run dev:docs
```

Expected output:
```
Docusaurus is running on http://localhost:3000
```

Or if port 3000 is busy, it might say:
```
Docusaurus is running on http://localhost:3001
```

## Testing the Complete Auth Flow

### Scenario 1: First-Time User (Not Logged In)

1. **Clear your browser storage:**
   - Open DevTools: Press `F12`
   - Go to `Application` tab
   - Click `Local Storage` → Select your localhost origin
   - Delete all `robotics_book_auth_*` entries

2. **Visit the protected page:**
   - Go to `http://localhost:3000/docs/intro` (or `3001` if that's where frontend is)
   - You should be **redirected to login page**: `http://localhost:3000/auth/signin`

3. **Create account:**
   - Email: `test@example.com`
   - Password: `MyPassword123` (must be 8+ characters)
   - Click "Sign In"

4. **Check localStorage:**
   - DevTools → Application → Local Storage
   - You should see:
     - `robotics_book_auth_token` = long JWT string
     - `robotics_book_auth_user` = JSON with user data

5. **Verify redirect:**
   - After login, should automatically go to `/docs/intro`
   - Should see course content
   - Should NOT be redirected to login

### Scenario 2: Returning User (Already Logged In)

1. **You're still logged in from Scenario 1**
2. **Refresh the page**: Press `F5`
3. **Expected**: Still see docs (not redirected to login)
4. **Why**: Token is in localStorage, so ProtectedDocsLayout finds it

### Scenario 3: Session Expired / Invalid Token

1. **Simulate expired token:**
   - DevTools → Application → Local Storage
   - Change `robotics_book_auth_token` to random gibberish
   - Example: change `eyJ...` to `xxx`

2. **Refresh the page**: Press `F5`
3. **Expected**: Redirected to login page
4. **Why**: Backend can't validate the fake token

### Scenario 4: Manual Logout

1. **Clear storage manually:**
   - DevTools → Application → Local Storage
   - Delete `robotics_book_auth_token`
   - Delete `robotics_book_auth_user`

2. **Refresh page or visit `/docs/intro`**
3. **Expected**: Redirected to login
4. **Why**: No token found in localStorage

## What Each Component Does

### Frontend Component: ProtectedDocsLayout
**File**: `src/components/ProtectedDocsLayout.tsx`

When a user visits `/docs/intro`:

```
1. Check if token exists in localStorage
2. If NO token → Show "Verifying access..." → Redirect to /auth/signin
3. If token EXISTS → Verify with backend (GET /api/auth/verify)
4. If backend says valid → Show course content
5. If backend says invalid → Redirect to login
```

### Backend Route: /api/auth/signin
**File**: `backend/routes/auth.routes.ts` (lines 62-112)

When login form is submitted:

```
1. Receive email and password
2. Find user in database (users table)
3. Check if password matches using bcrypt
4. If password wrong → Return error
5. If password correct:
   - Create new token (JWT, expires in 30 minutes)
   - Save token to sessions table in database
   - Return token and user data to frontend
6. Frontend stores token in localStorage
```

### Backend Route: /api/auth/verify
**File**: `backend/routes/auth.routes.ts` (lines 136-168)

When frontend needs to check if token is still valid:

```
1. Receive JWT token from Authorization header
2. Verify JWT signature using JWT_SECRET
3. Check if session exists in database
4. If valid:
   - Return { valid: true, user: {...} }
5. If invalid:
   - Return { valid: false, error: "..." }
```

## The Bug I Fixed

### What Was Wrong
Backend returned token like this:
```json
{
  "token": "eyJhbGc...",
  "session": { "expiresAt": "..." }
}
```

But frontend looked for it here:
```typescript
data.session.token  // ❌ undefined (token is not in session)
```

So the token was never stored, and everyone was always logged out.

### What I Fixed
Backend now returns:
```json
{
  "session": {
    "token": "eyJhbGc...",
    "expiresAt": "..."
  }
}
```

Frontend correctly reads:
```typescript
data.session.token  // ✅ found!
```

## Common Issues and Solutions

### Issue: "Still seeing docs without login"

**Check 1: Is backend running?**
```bash
# In browser console:
fetch('http://localhost:3000/health')
  .then(r => r.text())
  .then(t => console.log(t))
  .catch(e => console.log('Backend not running:', e))
```

Expected response: "OK" or similar

**Check 2: Is localStorage accessible?**
```bash
# In browser console:
localStorage.setItem('test', 'value')
console.log(localStorage.getItem('test'))
```

If you see errors, localStorage might be disabled.

**Check 3: Clear and test**
```bash
# In browser console:
localStorage.clear()
sessionStorage.clear()
```
Then refresh page and try login again.

### Issue: "Can't login - stuck on form"

**Backend might be down:**
```bash
# In terminal where backend is running, look for errors
# or restart:
npm run dev
```

**Database might be locked:**
- Close any open database connections
- Try restarting backend

### Issue: "Login works but redirects to /docs/intro then back to login"

This might happen if:
1. Token expires (set for 30 minutes)
2. Backend can't find the session in database
3. JWT signature verification fails

Check backend logs for errors.

## Environment Variables

**Critical Settings** (already set in `.env`):

```
JWT_SECRET=491146e6b0b894f4c3b3de276502d7281ba63f9005c0a58ec1593b67019721dc
# ^ Do NOT share this! It's the secret key for signing tokens

PORT=3000
# ^ The port both servers use

NODE_ENV=development
# ^ Development mode (verbose logging)
```

## Database Schema

**users table:**
- `id` - Unique user ID
- `email` - Login email (must be unique)
- `password_hash` - Bcrypt hashed password
- `name` - User's name
- `created_at` - When account was created

**sessions table:**
- `id` - Session ID
- `user_id` - Which user owns this session
- `token` - The JWT token
- `expires_at` - When token expires
- `created_at` - When session was created

Database file: `robotics_book.db`

## Testing Checklist

- [ ] Backend running on port 3000
- [ ] Frontend running (can be 3000 or 3001)
- [ ] Can signup new account
- [ ] Token appears in localStorage after login
- [ ] Refresh page while logged in → still logged in
- [ ] Clear token from localStorage → redirected to login
- [ ] Can login with existing account
- [ ] Can navigate between different `/docs/*` pages without relogging

## Security Reminders

⚠️ **For Development Only:**
- JWT_SECRET is visible in `.env` (that's fine for local dev)
- Tokens are in localStorage (accessible via JavaScript)
- Database is local SQLite file (fine for dev)

⚠️ **For Production:**
- Never commit JWT_SECRET to git
- Use httpOnly cookies instead of localStorage
- Use HTTPS only
- Deploy backend and frontend as single unit (same origin)
- Rotate JWT_SECRET periodically
- Add rate limiting on auth endpoints
- Use stronger password requirements

---

**Ready to test?** Run both servers and try the scenarios above!
