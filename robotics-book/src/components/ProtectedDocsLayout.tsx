import React, { useEffect } from 'react';
import { useAuthContext } from './AuthProvider';

interface ProtectedDocsLayoutProps {
  children: React.ReactNode;
}

/**
 * ProtectedDocsLayout - Wraps the docs to enforce authentication
 *
 * Redirects unauthenticated users to the signin page
 * Shows loading state while auth is being verified
 */
export const ProtectedDocsLayout: React.FC<ProtectedDocsLayoutProps> = ({
  children,
}) => {
  const { isAuthenticated, isLoading } = useAuthContext();

  useEffect(() => {
    // Only redirect if not loading and not authenticated
    if (!isLoading && !isAuthenticated && typeof window !== 'undefined') {
      // Store the return URL so user can go back after login
      sessionStorage.setItem('returnUrl', window.location.pathname);
      window.location.href = '/auth/signin';
    }
  }, [isAuthenticated, isLoading]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Verifying access...</p>
      </div>
    );
  }

  // Show nothing while redirecting (prevent flash of content)
  if (!isAuthenticated) {
    return null;
  }

  // User is authenticated, show the docs
  return <>{children}</>;
};

export default ProtectedDocsLayout;
