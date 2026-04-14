import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUserRole } from '@/hooks/useUserRole';
import { UserRole, getDefaultRouteForRole } from '@/config/routes';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { hasKeycloakRole, KEYCLOAK_ROLES } from '@/utils/keycloakRoles';
import { useAuth } from '@/contexts/AuthContext';
import { AccessDeniedModal } from '@/components/ui/access-denied-modal';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallbackRole?: UserRole;
  showError?: boolean;
}

const REDIRECT_TRACKING_KEY = 'roleGuard_redirectHistory';
const MAX_REDIRECT_CHAIN = 2;

function getRedirectHistory(): string[] {
  try {
    const stored = sessionStorage.getItem(REDIRECT_TRACKING_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function addToRedirectHistory(path: string): void {
  try {
    const history = getRedirectHistory();
    history.push(path);
    const recentHistory = history.slice(-10);
    sessionStorage.setItem(REDIRECT_TRACKING_KEY, JSON.stringify(recentHistory));
  } catch {

  }
}

function clearRedirectHistory(): void {
  try {
    sessionStorage.removeItem(REDIRECT_TRACKING_KEY);
  } catch {
 
  }
}


function isInRedirectLoop(targetPath: string): boolean {
  const history = getRedirectHistory();

  if (history.length === 0) return false;

  const lastPath = history[history.length - 1];
  if (lastPath === targetPath) return true;

  if (history.length >= MAX_REDIRECT_CHAIN) {
    const recentPaths = history.slice(-MAX_REDIRECT_CHAIN);
    const uniquePaths = new Set(recentPaths);
    if (uniquePaths.size <= 2) {
      return true;
    }
  }

  return false;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({
  children,
  allowedRoles,
  fallbackRole,
  showError = false
}) => {
  const { currentRole, isAuthenticated, user } = useUserRole();
  const { logout, isLoggingOut } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (currentRole && allowedRoles.includes(currentRole)) {
      clearRedirectHistory();
    }
  }, [location.pathname, currentRole, allowedRoles]);

  if (!isAuthenticated()) {
    return <>{children}</>;
  }

  if (!currentRole && user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription className="space-y-4">
            <p>Your account doesn't have a valid role assigned.</p>
            <p className="text-sm text-muted-foreground">
              Please contact support for assistance.
            </p>
            <Button
              variant="outline"
              onClick={async () => {
                clearRedirectHistory();
                await logout();
              }}
              className="w-full"
              disabled={isLoggingOut}
            >
              {isLoggingOut ? 'Logging out...' : 'Log Out'}
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!currentRole) {
    return <Navigate to="/" replace />;
  }

  const hasAccess = allowedRoles.includes(currentRole);

  if (!hasAccess) {
    const targetPath = getDefaultRouteForRole(currentRole);

    if (isInRedirectLoop(targetPath) || location.pathname === targetPath) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-4"
          style={{ backgroundColor: '#ffffff' }}
        >
          <div
            className="max-w-md w-full rounded-lg shadow-lg p-8 text-center space-y-6"
            style={{
              backgroundColor: '#ffffff',
              border: '2px solid #468b78'
            }}
          >
            <div className="flex flex-col items-center space-y-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ backgroundColor: '#468b7820' }}
              >
                <AlertTriangle className="h-8 w-8" style={{ color: '#468b78' }} />
              </div>
              <h2
                className="text-2xl font-bold"
                style={{ color: '#231f20' }}
              >
                Another Session Active
              </h2>
            </div>

            <p
              className="text-base leading-relaxed"
              style={{ color: '#5d5d5d' }}
            >
              Another session is already open in this browser. Please log out to continue.
            </p>

            <Button
              onClick={async () => {
                clearRedirectHistory();
                await logout();
              }}
              className="w-full h-12 text-base font-medium"
              style={{
                backgroundColor: '#468b78',
                color: '#ffffff'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#3a7463';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#468b78';
              }}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? 'Logging out...' : 'Log Out'}
            </Button>
          </div>
        </div>
      );
    }

    addToRedirectHistory(location.pathname);
    return <Navigate to={targetPath} replace />;
  }

  return <>{children}</>;
};


export const withRoleGuard = (
  Component: React.ComponentType<any>,
  allowedRoles: UserRole[],
  options?: { fallbackRole?: UserRole; showError?: boolean }
) => {
  return (props: any) => (
    <RoleGuard
      allowedRoles={allowedRoles}
      fallbackRole={options?.fallbackRole}
      showError={options?.showError}
    >
      <Component {...props} />
    </RoleGuard>
  );
};

export default RoleGuard;