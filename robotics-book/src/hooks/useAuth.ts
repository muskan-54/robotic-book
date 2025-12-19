import { useState, useEffect, useCallback } from 'react';

/**
 * useAuth Hook - Authentication State Management
 *
 * This hook provides authentication functionality for the Robotics Book frontend.
 * It handles user signup, signin, signout, and session management.
 *
 * Usage:
 * ```tsx
 * const { user, isLoading, signin, signup, signout } = useAuth();
 * ```
 */

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  emailVerified?: boolean;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
  // Custom robotics book fields
  software_level?: string;
  robotics_experience?: string;
  learning_style?: string;
  preferred_language?: string;
}

export interface AuthSession {
  token: string;
  expiresAt: string;
}

export interface AuthResponse {
  user?: AuthUser;
  session?: AuthSession;
  success?: boolean;
  error?: string;
}

export interface UseAuthReturn {
  user: AuthUser | null;
  session: AuthSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  // Auth methods
  signup: (email: string, password: string, name?: string) => Promise<void>;
  signin: (email: string, password: string) => Promise<void>;
  signout: () => Promise<void>;
  updateProfile: (updates: Partial<AuthUser>) => Promise<void>;

  // Session methods
  refreshToken: () => Promise<void>;
  validateSession: () => Promise<boolean>;
  clearError: () => void;
}

const AUTH_SERVICE_URL = process.env.REACT_APP_AUTH_URL || 'http://localhost:3000';
const TOKEN_STORAGE_KEY = 'robotics_book_auth_token';
const USER_STORAGE_KEY = 'robotics_book_auth_user';

/**
 * Get token from local storage
 */
function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

/**
 * Store token in local storage
 */
function setStoredToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

/**
 * Get user from local storage
 */
function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem(USER_STORAGE_KEY);
  return user ? JSON.parse(user) : null;
}

/**
 * Store user in local storage
 */
function setStoredUser(user: AuthUser | null): void {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
}

/**
 * Main authentication hook
 */
export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Initialize auth state from storage and verify session
   */
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedToken = getStoredToken();
        const storedUser = getStoredUser();

        if (storedToken && storedUser) {
          // Verify token is still valid
          const isValid = await validateSessionToken(storedToken);
          if (isValid) {
            setUser(storedUser);
            setSession({ token: storedToken, expiresAt: new Date().toISOString() });
          } else {
            // Clear invalid session
            setStoredToken(null);
            setStoredUser(null);
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Make authenticated API request
   */
  const makeAuthRequest = useCallback(
    async (
      endpoint: string,
      options: RequestInit = {}
    ): Promise<any> => {
      const token = getStoredToken();
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${AUTH_SERVICE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `HTTP ${response.status}: ${response.statusText}`
        );
      }

      return response.json();
    },
    []
  );

  /**
   * Validate session token
   */
  const validateSessionToken = useCallback(async (token: string): Promise<boolean> => {
    try {
      const response = await fetch(`${AUTH_SERVICE_URL}/api/auth/verify`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return response.ok;
    } catch (err) {
      return false;
    }
  }, []);

  /**
   * Sign up with email and password
   */
  const signup = useCallback(
    async (email: string, password: string, name?: string): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`${AUTH_SERVICE_URL}/api/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, name }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Signup failed');
        }

        const data = (await response.json()) as AuthResponse;

        if (data.user && data.session) {
          setUser(data.user);
          setSession(data.session);
          setStoredToken(data.session.token);
          setStoredUser(data.user);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Signup failed';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /**
   * Sign in with email and password
   */
  const signin = useCallback(
    async (email: string, password: string): Promise<void> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`${AUTH_SERVICE_URL}/api/auth/signin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Signin failed');
        }

        const data = (await response.json()) as AuthResponse;

        if (data.user && data.session) {
          setUser(data.user);
          setSession(data.session);
          setStoredToken(data.session.token);
          setStoredUser(data.user);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Signin failed';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /**
   * Sign out
   */
  const signout = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const token = getStoredToken();
      if (token) {
        await makeAuthRequest('/api/auth/signout', { method: 'POST' });
      }
    } catch (err) {
      console.error('Signout error:', err);
      // Clear session anyway on client side
    } finally {
      setUser(null);
      setSession(null);
      setStoredToken(null);
      setStoredUser(null);
      setIsLoading(false);
    }
  }, [makeAuthRequest]);

  /**
   * Update user profile
   */
  const updateProfile = useCallback(
    async (updates: Partial<AuthUser>): Promise<void> => {
      setError(null);

      try {
        // Determine which endpoint to use based on update type
        const isBackgroundUpdate = [
          'software_level',
          'robotics_experience',
          'learning_style',
          'preferred_language',
        ].some((key) => key in updates);

        const endpoint = isBackgroundUpdate
          ? '/api/auth/profile/background'
          : '/api/auth/profile';

        const response = await makeAuthRequest(endpoint, {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });

        if (response.user) {
          const updatedUser = { ...user, ...response.user } as AuthUser;
          setUser(updatedUser);
          setStoredUser(updatedUser);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Profile update failed';
        setError(message);
        throw err;
      }
    },
    [user, makeAuthRequest]
  );

  /**
   * Refresh token (extend session)
   */
  const refreshToken = useCallback(async (): Promise<void> => {
    try {
      const response = await makeAuthRequest('/api/auth/verify', { method: 'GET' });

      if (response.user && response.valid) {
        setUser(response.user);
        setStoredUser(response.user);
      }
    } catch (err) {
      // Token is invalid, clear session
      signout();
    }
  }, [makeAuthRequest, signout]);

  /**
   * Validate current session
   */
  const validateSession = useCallback(async (): Promise<boolean> => {
    try {
      const token = getStoredToken();
      if (!token) return false;

      const isValid = await validateSessionToken(token);
      if (!isValid) {
        signout();
      }
      return isValid;
    } catch (err) {
      return false;
    }
  }, [validateSessionToken, signout]);

  /**
   * Clear error message
   */
  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  return {
    user,
    session,
    isLoading,
    isAuthenticated: !!user,
    error,
    signup,
    signin,
    signout,
    updateProfile,
    refreshToken,
    validateSession,
    clearError,
  };
}

export default useAuth;
