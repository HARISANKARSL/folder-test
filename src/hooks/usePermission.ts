import { useMemo } from 'react';
import { usePermissions } from '@/contexts/PermissionsContext';
import { PermissionAction, PermissionCheckResult } from '@/types/permissions';

export const usePermission = (
  featureCode: string,
  action?: PermissionAction
): PermissionCheckResult & {
  canPerform: boolean;
  loading: boolean;
} => {
  const { hasPermission, loading, getFeaturePermissions } = usePermissions();

  const result = useMemo(() => {
    const permissions = getFeaturePermissions(featureCode);

    return {
      canRead: hasPermission(featureCode, 'read'),
      canCreate: hasPermission(featureCode, 'create'),
      canUpdate: hasPermission(featureCode, 'update'),
      canDelete: hasPermission(featureCode, 'delete'),
      canPerform: action ? hasPermission(featureCode, action) : hasPermission(featureCode, 'read'),
      loading,
      permissions
    };
  }, [featureCode, action, hasPermission, loading, getFeaturePermissions]);

  return result;
};

export const useMultiplePermissions = (
  featureCodes: string[]
): Record<string, PermissionCheckResult> => {
  const { hasPermission, getFeaturePermissions } = usePermissions();

  return useMemo(() => {
    const results: Record<string, PermissionCheckResult> = {};

    featureCodes.forEach(code => {
      results[code] = {
        canRead: hasPermission(code, 'read'),
        canCreate: hasPermission(code, 'create'),
        canUpdate: hasPermission(code, 'update'),
        canDelete: hasPermission(code, 'delete'),
        permissions: getFeaturePermissions(code)
      };
    });

    return results;
  }, [featureCodes, hasPermission, getFeaturePermissions]);
};

export const useRoutePermission = (route: string) => {
  const { canAccessRoute, loading } = usePermissions();

  return useMemo(() => ({
    canAccess: canAccessRoute(route),
    loading
  }), [route, canAccessRoute, loading]);
};
