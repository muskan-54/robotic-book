import React, { createContext, useContext, ReactNode } from 'react';
import { useAuth, UseAuthReturn } from '../hooks/useAuth';

/**
 * AuthContext - Global authentication state context
 *
 * This context makes authentication state available throughout your app.
 *
 * Usage:
 * ```tsx
 * // 1. Wrap your app with AuthProvider
 * <AuthProvider>
 *   <App />
 * </AuthProvider>
 *
 * // 2. Use in any component
 * const { user, signin, signup } = useAuthContext();
 * ```
 */

const AuthContext = createContext<UseAuthReturn | undefined>(undefined);

export interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Auth Provider Component
 *
 * Wraps your app and provides authentication context to all child components.
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const auth = useAuth();

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
};

/**
 * Hook to access auth context
 *
 * Must be used inside AuthProvider
 */
export const useAuthContext = (): UseAuthReturn => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }

  return context;
};

/**
 * Higher-order component for protecting routes
 *
 * Usage:
 * ```tsx
 * const ProtectedComponent = withAuth(Dashboard);
 * ```
 */
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  options?: {
    redirect?: string;
    fallback?: React.ReactNode;
  }
): React.FC<P> {
  return (props: P) => {
    const { isAuthenticated, isLoading } = useAuthContext();

    if (isLoading) {
      return <>{options?.fallback || <div>Loading...</div>}</>;
    }

    if (!isAuthenticated) {
      // In a real app, you'd use React Router to redirect
      if (typeof window !== 'undefined') {
        window.location.href = options?.redirect || '/auth/signin';
      }
      return null;
    }

    return <Component {...props} />;
  };
}

/**
 * Component to conditionally render based on auth state
 *
 * Usage:
 * ```tsx
 * <IfAuthenticated>
 *   <Dashboard />
 * </IfAuthenticated>
 * ```
 */
export interface IfAuthenticatedProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export const IfAuthenticated: React.FC<IfAuthenticatedProps> = ({
  children,
  fallback,
}) => {
  const { isAuthenticated } = useAuthContext();
  return isAuthenticated ? <>{children}</> : <>{fallback}</>;
};

/**
 * Component to conditionally render based on non-auth state
 *
 * Usage:
 * ```tsx
 * <IfNotAuthenticated>
 *   <SigninButton />
 * </IfNotAuthenticated>
 * ```
 */
export interface IfNotAuthenticatedProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export const IfNotAuthenticated: React.FC<IfNotAuthenticatedProps> = ({
  children,
  fallback,
}) => {
  const { isAuthenticated } = useAuthContext();
  return !isAuthenticated ? <>{children}</> : <>{fallback}</>;
};

/**
 * Component to display loading state during auth operations
 */
export const AuthLoading: React.FC<{ children?: ReactNode }> = ({
  children,
}) => {
  const { isLoading } = useAuthContext();
  return isLoading ? <>{children || <div>Loading...</div>}</> : null;
};

/**
 * Component to display error message
 */
export const AuthError: React.FC<{
  onDismiss?: () => void;
  className?: string;
}> = ({ onDismiss, className = '' }) => {
  const { error, clearError } = useAuthContext();

  if (!error) return null;

  const handleDismiss = () => {
    clearError();
    onDismiss?.();
  };

  return (
    <div
      className={`rounded-md bg-red-50 p-4 ${className}`}
      role="alert"
    >
      <div className="flex">
        <div className="flex-shrink-0">
          <svg
            className="h-5 w-5 text-red-400"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="ml-3">
          <p className="text-sm font-medium text-red-800">{error}</p>
        </div>
        <div className="ml-auto pl-3">
          <button
            type="button"
            onClick={handleDismiss}
            className="inline-flex text-gray-400 hover:text-gray-500"
          >
            <span className="sr-only">Dismiss</span>
            <svg
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Component to display current user info
 */
export const CurrentUser: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const { user } = useAuthContext();

  if (!user) return null;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {user.image && (
        <img
          src={user.image}
          alt={user.name || user.email}
          className="h-8 w-8 rounded-full"
        />
      )}
      <div>
        <p className="text-sm font-medium text-gray-900">
          {user.name || user.email}
        </p>
        {user.name && (
          <p className="text-xs text-gray-500">{user.email}</p>
        )}
      </div>
    </div>
  );
};

export default AuthProvider;
