import React, { createContext, useContext, useEffect, useState, ReactNode, useMemo, useCallback } from 'react';
import { Permission, PermissionAction } from '@/types/permissions';
import { useAuth } from './AuthContext';
import { getUserProfile } from '@/services/keycloak';
import { getFeatureByRoute } from '@/config/permissionConfig';
import { toast } from 'sonner';

interface PermissionsContextValue {
  permissions: Permission[];
  profileData: any;
  loading: boolean;
  error: Error | null;
  hasPermission: (featureCode: string, action: PermissionAction) => boolean;
  hasFeatureAccess: (featureCode: string) => boolean;
  canAccessRoute: (route: string) => boolean;
  getFeaturePermissions: (featureCode: string) => Permission | null;
  refetchPermissions: () => Promise<void>;
}

const PermissionsContext = createContext<PermissionsContextValue | undefined>(undefined);

export const PermissionsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { user, isAuthenticated } = useAuth();

  const fetchPermissions = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setPermissions([]);
      setProfileData(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const profile = await getUserProfile();
      const userPermissions = profile?.permissions || [];

      setProfileData(profile);
      setPermissions(userPermissions);
    } catch (err) {
      setError(err as Error);
      setPermissions([]);
      toast.error('Failed to load permissions. Please try refreshing the page.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  // Fetch permissions only once after login
  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const hasPermission = useCallback((featureCode: string, action: PermissionAction): boolean => {
    if (!permissions.length) {
      return false;
    }

    const permission = permissions.find(p => p.featureCode === featureCode);
    if (!permission) {
      return false;
    }

    switch (action) {
      case 'read':
        return permission.canRead;
      case 'create':
        return permission.canCreate;
      case 'update':
        return permission.canUpdate;
      case 'delete':
        return permission.canDelete;
      default:
        return false;
    }
  }, [permissions]);

  const hasFeatureAccess = useCallback((featureCode: string): boolean => {
    return hasPermission(featureCode, 'read');
  }, [hasPermission]);

  const canAccessRoute = useCallback((route: string): boolean => {
    const feature = getFeatureByRoute(route);

    if (!feature) {
      return true;
    }

    return hasFeatureAccess(feature.featureCode);
  }, [hasFeatureAccess]);

  const getFeaturePermissions = useCallback((featureCode: string): Permission | null => {
    return permissions.find(p => p.featureCode === featureCode) || null;
  }, [permissions]);

  const value: PermissionsContextValue = useMemo(() => ({
    permissions,
    profileData,
    loading,
    error,
    hasPermission,
    hasFeatureAccess,
    canAccessRoute,
    getFeaturePermissions,
    refetchPermissions: fetchPermissions
  }), [
    permissions,
    profileData,
    loading,
    error,
    hasPermission,
    hasFeatureAccess,
    canAccessRoute,
    getFeaturePermissions,
    fetchPermissions
  ]);

  return (
    <PermissionsContext.Provider value={value}>
      {children}
    </PermissionsContext.Provider>
  );
};

export const usePermissions = (): PermissionsContextValue => {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error('usePermissions must be used within PermissionsProvider');
  }
  return context;
};
