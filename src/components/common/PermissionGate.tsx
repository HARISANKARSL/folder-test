import React, { ReactNode } from 'react';
import { usePermissions } from '@/contexts/PermissionsContext';
import { PermissionAction } from '@/types/permissions';

interface PermissionGateProps {
  children: ReactNode;
  featureCode: string;
  action?: PermissionAction;
  fallback?: ReactNode;
  requirePermission?: boolean;
}

export const PermissionGate: React.FC<PermissionGateProps> = ({
  children,
  featureCode,
  action = 'read',
  fallback = null,
  requirePermission = true
}) => {
  const { hasPermission, loading } = usePermissions();

  if (!requirePermission) {
    return <>{children}</>;
  }

  if (loading) {
    return null;
  }

  const hasAccess = hasPermission(featureCode, action);

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export const usePermissionGate = (featureCode: string, action: PermissionAction = 'read') => {
  const { hasPermission, loading } = usePermissions();

  return {
    show: !loading && hasPermission(featureCode, action),
    loading,
    hasPermission: hasPermission(featureCode, action)
  };
};

export default PermissionGate;
