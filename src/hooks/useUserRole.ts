import { useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/config/routes';

/**
 * Custom hook for user role detection and management
 * Provides utilities for role-based conditional rendering and navigation
 */
export const useUserRole = () => {
  const location = useLocation();
  const { user } = useAuth();

  // Get current user role (only from authenticated user context)
  // SECURITY: Never infer role from URL - only trust the authenticated user object
  const currentRole: UserRole | null = user?.role || null;

  // Role check utilities
  const isUser = (): boolean => currentRole === 'user';
  const isPandit = (): boolean => currentRole === 'heritage-guide';
  const isHeritageGuide = (): boolean => currentRole === 'heritage-guide';
  const isServiceProvider = (): boolean => currentRole === 'service-provider';

  // Portal check utilities
  const isInUserPortal = (): boolean => {
    const userPaths = ['/', '/explore', '/vault', '/celebrates-culture', '/knowledge-hub'];
    return userPaths.includes(location.pathname) || location.pathname === '/';
  };

  const isInHeritageGuidePortal = (): boolean => {
    return location.pathname.startsWith('/heritage-guide');
  };

  const isInServiceProviderPortal = (): boolean => {
    return location.pathname.startsWith('/service-provider');
  };

  // Role-based display utilities
  const getRoleDisplayName = (role?: UserRole): string => {
    switch (role || currentRole) {
      case 'user':
        return 'Yajman';
      case 'heritage-guide':
        return 'Heritage Guide';
      case 'service-provider':
        return 'Service Provider';
      default:
        return 'Guest';
    }
  };

  const getRoleIcon = (role?: UserRole): string => {
    switch (role || currentRole) {
      case 'user':
        return '🏛️';
      case 'heritage-guide':
        return '📿';
      case 'service-provider':
        return '🛠️';
      default:
        return '👤';
    }
  };

  // Navigation utilities
  const canAccessRoute = (targetRole: UserRole): boolean => {
    return currentRole === targetRole;
  };

  const getPortalBasePath = (role?: UserRole): string => {
    switch (role || currentRole) {
      case 'user':
        return '/';
      case 'heritage-guide':
        return '/heritage-guide';
      case 'service-provider':
        return '/service-provider/dashboard';
      default:
        return '/login';
    }
  };

  // Authentication status
  const isAuthenticated = (): boolean => {
    return !!user;
  };

  const requiresAuthentication = (): boolean => {
    const publicPaths = ['/login'];
    return !publicPaths.includes(location.pathname);
  };

  return {
    // Current state
    currentRole,
    currentPath: location.pathname,
    
    // Role checks
    isUser,
    isPandit,
    isHeritageGuide,
    isServiceProvider,
    
    // Portal checks
    isInUserPortal,
    isInHeritageGuidePortal,
    isInServiceProviderPortal,
    
    // Display utilities
    getRoleDisplayName,
    getRoleIcon,
    
    // Navigation utilities
    canAccessRoute,
    getPortalBasePath,
    
    // Authentication
    isAuthenticated,
    requiresAuthentication,
    
    // User info (from context)
    user
  };
};

export default useUserRole;