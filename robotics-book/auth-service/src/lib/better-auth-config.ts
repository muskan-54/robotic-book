import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { postgresAdapter } from './better-auth-adapter.js';

/**
 * Better-Auth Configuration
 *
 * This configuration sets up better-auth with your PostgreSQL database
 * using the custom adapter pattern. It provides email/password auth,
 * session management, and is extensible for OAuth providers.
 */

export const auth = betterAuth({
  // Base configuration - use port 3000 (same as frontend)
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
  basePath: '/auth',
  secret: process.env.BETTER_AUTH_SECRET || process.env.JWT_SECRET,

  // Database adapter - uses your existing PostgreSQL setup
  database: postgresAdapter,

  // Email and password authentication
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: false, // Set to true in production
  },

  // Session configuration
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days (604800 seconds)
    updateAge: 60 * 60 * 24, // Update session age every day
  },

  // Callback URLs for OAuth flows
  redirects: {
    signIn: process.env.SIGNIN_REDIRECT_URL || 'http://localhost:3000/dashboard',
    signUp: process.env.SIGNUP_REDIRECT_URL || 'http://localhost:3000/onboarding',
    signOut: process.env.SIGNOUT_REDIRECT_URL || 'http://localhost:3000',
    error: process.env.ERROR_REDIRECT_URL || 'http://localhost:3000/auth/error',
  },

  // Trust proxy settings (important for production)
  trustedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(','),

  // Plugins - will add OAuth, 2FA, etc here
  plugins: [],
});

/**
 * Helper functions for auth operations
 */

export interface SignUpInput {
  email: string;
  password: string;
  name?: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface AuthResponse<T = any> {
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Sign up a new user with email and password
 */
export async function signUpEmail(
  input: SignUpInput
): Promise<AuthResponse> {
  try {
    // Use better-auth API to create user
    const result = await (auth.api as any).signUpEmail?.(input);
    return result || { data: { success: true } };
  } catch (error) {
    return {
      error: {
        code: 'SIGNUP_ERROR',
        message: error instanceof Error ? error.message : 'Signup failed',
      },
    };
  }
}

/**
 * Sign in with email and password
 */
export async function signInEmail(
  input: SignInInput
): Promise<AuthResponse> {
  try {
    const result = await (auth.api as any).signInEmail?.(input);
    return result || { data: { success: true } };
  } catch (error) {
    return {
      error: {
        code: 'SIGNIN_ERROR',
        message: error instanceof Error ? error.message : 'Signin failed',
      },
    };
  }
}

/**
 * Get current session by token
 */
export async function getSession(token: string) {
  try {
    const session = await postgresAdapter.getSessionByToken(token);
    if (!session) {
      return {
        error: {
          code: 'SESSION_NOT_FOUND',
          message: 'Session not found or expired',
        },
      };
    }

    // Fetch user data for session
    const user = await postgresAdapter.getUser(session.userId);
    return {
      data: {
        session,
        user,
      },
    };
  } catch (error) {
    return {
      error: {
        code: 'GET_SESSION_ERROR',
        message: error instanceof Error ? error.message : 'Failed to get session',
      },
    };
  }
}

/**
 * Sign out by invalidating session
 */
export async function signOut(token: string) {
  try {
    await postgresAdapter.deleteSessionByToken(token);
    return { data: { success: true } };
  } catch (error) {
    return {
      error: {
        code: 'SIGNOUT_ERROR',
        message: error instanceof Error ? error.message : 'Signout failed',
      },
    };
  }
}

export default auth;
