import React, { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { usePermissions } from '@/contexts/PermissionsContext';
import { useAuth } from '@/contexts/AuthContext';
import { AccessDenied } from '@/components/common/AccessDenied';
import { getFeatureByRoute } from '@/config/permissionConfig';

interface PermissionGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
  requirePermission?: boolean;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  children,
  fallback,
  requirePermission = true
}) => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { canAccessRoute, loading, permissions } = usePermissions();

  if (!requirePermission) {
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading permissions...</p>
        </div>
      </div>
    );
  }

  const feature = getFeatureByRoute(location.pathname);

  if (!feature) {
    return <>{children}</>;
  }

  const hasAccess = canAccessRoute(location.pathname);

  if (!hasAccess) {

    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <AccessDenied
        variant="page"
        featureName={feature.featureName}
      />
    );
  }

  return <>{children}</>;
};

export default PermissionGuard;
