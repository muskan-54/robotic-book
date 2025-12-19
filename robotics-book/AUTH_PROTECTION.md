# Authentication Protection - Documentation Access Required

## Overview

The robotics book is now **protected** - users must log in before accessing the course documentation. This document explains how it works and how to test it.

## What Changed

### New Components

1. **ProtectedDocsLayout** (`src/components/ProtectedDocsLayout.tsx`)
   - Wraps the docs and enforces authentication
   - Shows loading state while checking login status
   - Redirects to signin page if not authenticated
   - Stores the original URL to redirect back after login

2. **Custom DocLayout** (`src/theme/DocLayout.tsx`)
   - Integrates ProtectedDocsLayout with Docusaurus
   - Automatically protects all `/docs/*` pages

### Updated Files

- **src/pages/auth/signin.tsx**
  - Now redirects to the original page after successful login
  - Uses `sessionStorage` to store and retrieve the intended destination

## How It Works

```
User visits /docs/intro (not logged in)
    ↓
ProtectedDocsLayout detects no auth
    ↓
Stores URL in sessionStorage: /docs/intro
    ↓
Redirects to /auth/signin
    ↓
User enters credentials and clicks "Sign In"
    ↓
Authentication succeeds
    ↓
Retrieves stored URL from sessionStorage
    ↓
Redirects back to /docs/intro (or original page)
    ↓
ProtectedDocsLayout verifies auth and shows docs
```

## Pages Affected

### Protected (Requires Login)
- ✅ `/docs/*` - All documentation pages
- ✅ `/docs/intro` - Course introduction
- ✅ `/docs/chapter-*` - All course chapters

### Unprotected (Open Access)
- ❌ `/` - Homepage
- ❌ `/auth/signin` - Login page
- ❌ `/auth/signup` - Signup page
- ❌ `/blog` - Blog (if any)

## Testing the Protection

### 1. Test Redirect Flow

```bash
# In a new browser or incognito window:
1. Visit http://localhost:3000/docs/intro
2. Should redirect to http://localhost:3000/auth/signin
3. Sign up with new account:
   - Email: test@example.com
   - Password: Password123!
4. Should redirect back to /docs/intro
5. Should see course content
```

### 2. Test Session Persistence

```bash
1. After logging in, refresh the page (F5)
2. Should still see content (not redirected to login)
3. Token is stored in localStorage automatically
```

### 3. Test Logout (When Implemented)

```bash
1. Create a logout button using:
   const { signout } = useAuthContext();
   <button onClick={() => signout()}>Logout</button>
2. After logout, visiting /docs should redirect to signin
```

### 4. Test Multiple Protected Pages

```bash
1. Login once
2. Navigate between different /docs/* pages
3. Should not need to login again
4. Session should persist
```

## Browser Console Testing

```javascript
// Check current auth state
const token = localStorage.getItem('robotics_book_auth_token');
const user = localStorage.getItem('robotics_book_auth_user');
console.log('Token:', token);
console.log('User:', JSON.parse(user));

// Clear auth (simulate logout)
localStorage.removeItem('robotics_book_auth_token');
localStorage.removeItem('robotics_book_auth_user');
sessionStorage.clear();

// Try signup
const response = await fetch('/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'Password123!',
    name: 'Test User'
  })
});
const data = await response.json();
console.log('Signup response:', data);

// Try signin
const response = await fetch('/api/auth/signin', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'Password123!'
  })
});
const data = await response.json();
console.log('Signin response:', data);
```

## Implementation Details

### Authentication Flow

1. **useAuth Hook** (`src/hooks/useAuth.ts`)
   - Manages token and user state
   - Calls `/api/auth/*` endpoints
   - Stores/retrieves from localStorage

2. **AuthProvider** (`src/components/AuthProvider.tsx`)
   - Wraps entire app (in `src/theme/Root.tsx`)
   - Makes auth state available to all components
   - Provides `useAuthContext()` hook

3. **ProtectedDocsLayout**
   - Checks `useAuthContext()` for authentication
   - Redirects if not authenticated
   - Shows loading state during verification

## User Experience Timeline

### First-Time User (Not Logged In)
```
Homepage (visible)
  → Click "View Docs" or navigate to /docs
  → Redirect to /auth/signin
  → See login form
  → Click "Sign up here" (optional)
  → Create account → Logged in
  → Redirected to /docs
  → See course content
```

### Returning User (Already Logged In)
```
Visit http://localhost:3000/docs
  → Token found in localStorage
  → Auth verified
  → Show docs immediately (no redirect)
```

## Customization Options

### Change Redirect URL
Edit `src/components/ProtectedDocsLayout.tsx`:
```typescript
window.location.href = '/auth/signin';  // Change this
```

### Add Loading Spinner
Replace the loading div in `ProtectedDocsLayout.tsx`:
```typescript
if (isLoading) {
  return <CustomLoadingSpinner />;  // Use your own spinner
}
```

### Protect Other Routes
Use the `ProtectedDocsLayout` wrapper on other components:
```typescript
import { ProtectedDocsLayout } from '@site/src/components/ProtectedDocsLayout';

export default function SecretPage() {
  return (
    <ProtectedDocsLayout>
      <h1>Secret Content</h1>
    </ProtectedDocsLayout>
  );
}
```

## Troubleshooting

### Issue: Still seeing docs without login
- Check browser localStorage is not disabled
- Verify auth token endpoints are working (test in browser console)
- Check that `src/theme/DocLayout.tsx` exists
- Clear browser cache and localStorage

### Issue: Infinite redirect loop
- Check that `/auth/signin` is loading properly
- Verify Auth API is responding (test with curl)
- Check console for errors

### Issue: Can't login after signup
- Verify credentials are correct (password must be 8+ chars)
- Check backend `.env` has `JWT_SECRET` set
- Verify database (`robotics_book.db`) is writable
- Check console for specific error message

### Issue: Token expires during session
- Token is set to expire in 30 minutes (configurable in backend `.env`)
- When token expires, user will be redirected to login
- To change expiration, edit `JWT_EXPIRES_IN` in `.env`

## Next Steps

1. **Add Logout Button** - Create a navbar button that calls `signout()`
2. **Add Signup Page** - Create `/auth/signup` if not already done
3. **Add User Profile** - Display logged-in user info in navbar
4. **Add Remember Me** - Optional: extend token expiration for "remember me"
5. **Add Social Login** - Optional: Google, GitHub login integration

## Security Notes

⚠️ **Important**:
- Token is stored in localStorage (accessible via JavaScript)
- For highly sensitive apps, use httpOnly cookies instead
- Passwords are hashed with bcryptjs on the backend
- Always use HTTPS in production
- Keep `JWT_SECRET` safe and never commit to git

---

**Status**: ✅ Authentication protection is now active
**Last Updated**: December 19, 2025
