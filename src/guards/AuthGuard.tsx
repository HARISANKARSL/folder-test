import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { getDefaultRouteForRole } from '@/config/routes';
import { keycloak } from '@/services/keycloak';

interface AuthGuardProps {
  children: React.ReactNode;
  requiresAuth?: boolean;
  redirectTo?: string;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  requiresAuth = true,
  redirectTo = '/'
}) => {
  const authContext = useContext(AuthContext);
  const location = useLocation();

  if (!authContext || authContext.isLoading || !authContext.isInitialized) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="container mx-auto space-y-4">
          <Skeleton className="h-16 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  const { isAuthenticated, user } = authContext;

  if (requiresAuth && !isAuthenticated) {
    keycloak.login({ redirectUri: window.location.origin + location.pathname });
    return null; // Return null while redirecting
  }

  if (
    !requiresAuth &&
    isAuthenticated &&
    (location.pathname === '/' || location.pathname === '/login')
  ) {
    // Get default route for role
    const defaultRoute =
      user?.role ? getDefaultRouteForRole(user.role) : '/user';
    return <Navigate to={defaultRoute} replace />;
  }

  return <>{children}</>;
};

export default AuthGuard;