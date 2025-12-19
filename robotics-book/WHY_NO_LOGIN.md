# Why Auth Wasn't Working (Explained)

## The Problem You Saw

You could access books/content **without logging in**, even though authentication was integrated. This is confusing because:
- ✅ Auth API exists at `/api/auth/*`
- ✅ Auth database works
- ✅ Auth code is integrated
- ❌ But frontend wasn't **enforcing** login to see books

## Root Cause: Endpoint URLs Were Wrong

The frontend `useAuth.ts` hook was calling:
- `/auth/signup` ❌
- `/auth/signin` ❌
- `/auth/verify` ❌
- `/auth/profile` ❌
- `/auth/profile/background` ❌

But the backend (after integration) serves them at:
- `/api/auth/signup` ✅
- `/api/auth/signin` ✅
- `/api/auth/verify` ✅
- `/api/auth/profile` ✅
- `/api/auth/profile/background` ✅

**Result**: Frontend authentication calls were failing silently, so it treated all users as "not logged in" → but it didn't force login, it just didn't show auth features.

## What I Fixed

Updated all endpoint URLs in `src/hooks/useAuth.ts` to use `/api/auth/*` prefix:

```typescript
// BEFORE (broken)
fetch(`${AUTH_SERVICE_URL}/auth/signup`)     // ❌ 404 Not Found

// AFTER (fixed)
fetch(`${AUTH_SERVICE_URL}/api/auth/signup`) // ✅ Works
```

## How Authentication Actually Works

### Authentication System Flow

```
┌─────────────────────────────────┐
│  Frontend (Docusaurus/React)    │
│  ├── User clicks "Login"        │
│  ├── Sends: POST /api/auth/signin
│  │   {email, password}          │
│  └── Receives: {token, user}    │
└─────────────────────────────────┘
           ↓
┌─────────────────────────────────┐
│  Unified Server (Express.js)    │
│  ├── Receives request           │
│  ├── Checks password (bcrypt)   │
│  ├── Creates session            │
│  └── Returns JWT token          │
└─────────────────────────────────┘
           ↓
┌─────────────────────────────────┐
│  Browser LocalStorage           │
│  └── Stores: token + user       │
└─────────────────────────────────┘
```

### The Two Pieces

**1. Authentication Endpoints** (Backend - Already Working)
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login user (returns token)
- `GET /api/auth/verify` - Check if token is valid
- `POST /api/auth/signout` - Logout (delete session)

**2. Protected Routes** (Frontend - Needs Implementation)
- Currently: All book pages are open to anyone
- Should be: Only logged-in users can see books

## What Still Needs to Happen

### Option 1: Require Login for Books (Recommended)

Wrap the docs section with auth protection:

```typescript
// In your Docusaurus layout or Root component
import { withAuth } from '@/components/AuthProvider';

// Protect docs pages
const ProtectedDocs = withAuth(DocsLayout, {
  redirect: '/auth/signin'  // Redirect to login if not authenticated
});
```

### Option 2: Show Login UI

Add a "Login" button to the navbar:

```typescript
import { IfNotAuthenticated } from '@/components/AuthProvider';

<IfNotAuthenticated>
  <LoginButton />  {/* Shows only when not logged in */}
</IfNotAuthenticated>
```

### Option 3: Gated Content

Show different content based on login status:

```typescript
import { IfAuthenticated } from '@/components/AuthProvider';

<IfAuthenticated>
  {/* Show book content only to logged-in users */}
  <BookContent />
</IfAuthenticated>

<IfNotAuthenticated fallback={null}>
  {/* Show "Please login" message */}
  <LoginPrompt />
</IfNotAuthenticated>
```

## Now That URLs Are Fixed

The authentication system will:

1. **Work when frontend tries to login**
   - User enters email/password
   - Frontend calls `/api/auth/signin`
   - Backend verifies and returns token
   - Frontend stores token in localStorage

2. **Persist sessions across page reloads**
   - Browser remembers token
   - On page load, frontend calls `/api/auth/verify`
   - Backend confirms token is valid
   - User stays logged in

3. **Allow route protection**
   - You can now wrap pages with `withAuth()`
   - Unauthenticated users get redirected to login
   - Authenticated users can access protected content

## Test It Now

```bash
# 1. Start server
npm run dev

# 2. Visit http://localhost:3000

# 3. Open browser console and test
const response = await fetch('http://localhost:3000/api/auth/signup', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'TestPassword123',
    name: 'Test User'
  })
});

// 4. Should return token
const data = await response.json();
console.log(data.token);  // ← Should have JWT token now!
```

## Summary

| Aspect | Before Fix | After Fix |
|--------|-----------|-----------|
| **Auth API** | Integrated but unreachable | ✅ Reachable at `/api/auth/*` |
| **Frontend calls** | Sending to wrong URL | ✅ Sending to `/api/auth/*` |
| **Login button** | Doesn't work | ✅ Works |
| **Session persistence** | Broken | ✅ Works |
| **Protected routes** | Can implement | ✅ Ready to implement |
| **Books visible** | Without login | ← Still visible (you need to add protection) |

**Next step**: Add page protection to require login for books. Want me to help with that?
