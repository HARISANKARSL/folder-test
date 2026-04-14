import { useState, useCallback, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export const useHeaderNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isBookRitualModalOpen, setIsBookRitualModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);

  // Safe role detection that works with route-based detection
  const detectRoleFromRoute = (): string | null => {
    const path = location.pathname;

    if (path.startsWith('/service-provider')) {
      return 'service-provider';
    }
    if (path.startsWith('/heritage-guide')) {
      return 'heritage-guide';
    }
    if (
      path === '/' ||
      path.startsWith('/user') ||
      path.startsWith('/explore') ||
      path.startsWith('/vault') ||
      path.startsWith('/timeline') ||
      path.startsWith('/celebrates-culture') ||
      path.startsWith('/my-rituals') ||
      path.startsWith('/ritual-confirmation') ||
      path.startsWith('/knowledge-hub') ||
      path.startsWith('/saved-pandits') ||
      path.startsWith('/family-members') ||
      path.startsWith('/notifications') ||
      path.startsWith('/language-settings')
    ) {
      return 'user';
    }

    return null;
  };

  const currentRole = detectRoleFromRoute();
  
  // Try to get auth context, but don't fail if it's not available
  let user = null;
  let logout = () => {};
  let isLoggingOut = false;
  try {
    const authContext = useAuth();
    user = authContext.user;
    logout = authContext.logout;
    isLoggingOut = authContext.isLoggingOut;
  } catch (error) {
    // Auth context not available, use route-based detection
  }

  // Role check utilities
  const isUser = () => currentRole === 'user';
  const isHeritageGuide = () => currentRole === 'heritage-guide';
  const isServiceProvider = () => currentRole === 'service-provider';

  const handleLogout = useCallback(async () => {
    try {
      await logout(); // CRITICAL FIX: Add await
    } catch (error) {
      console.error('[useHeaderNavigation] Logout failed:', error);
    }
  }, [logout]);

  // Get active tab based on current path - memoized for performance
  const activeTab = useMemo(() => {
    const path = location.pathname;
    const searchParams = new URLSearchParams(location.search);

    if (isUser()) {
      if (path === '/user') return 'dashboard';
      if (path === '/explore') return 'explore';
      if (path === '/vault') return 'vault';
      if (path === '/timeline') return 'timeline';
      if (path === '/knowledge-hub') return 'knowledge-hub';
      if (path === '/celebrates-culture') return 'culture';
      if (path === '/my-rituals') return 'my-rituals';
    } else if (isHeritageGuide()) {
      if (path.startsWith('/heritage-guide')) {
        // Check for tab query parameter first
        const tab = searchParams.get('tab');
        if (tab) return tab;

        // Check for path-based routes
        if (path.includes('/advanced-search')) return 'advanced-search';
        if (path.includes('/add-new-bahi')) return 'add-new-bahi';
        if (path.includes('/services')) return 'services';
        if (path.includes('/earnings')) return 'earnings';
        if (path.includes('/ratings')) return 'ratings';
        if (path.includes('/vamshavali')) return 'trees';

        return 'dashboard'; // Default to dashboard
      }
    } else if (isServiceProvider()) {
      if (path === '/service-provider/dashboard' || path === '/service-provider') return 'dashboard';
      if (path.includes('add-on-services')) return 'add-on-services';
      if (path.includes('bookings')) return 'bookings';
      if (path.includes('ratings')) return 'ratings';
      if (path.includes('payments')) return 'payments';
    }
    return 'dashboard'; // Default fallback
  }, [location.pathname, location.search, isUser, isHeritageGuide, isServiceProvider]);

  const handleTabChange = useCallback((value: string) => {
    if (isUser()) {
      switch (value) {
        case 'dashboard': navigate('/user'); break;
        case 'explore': navigate('/explore'); break;
        case 'vault': navigate('/vault'); break;
        case 'knowledge-hub': navigate('/knowledge-hub'); break;
        case 'culture': navigate('/celebrates-culture'); break;
        case 'my-rituals': navigate('/my-rituals'); break;
      }
    } else if (isHeritageGuide()) {
      switch (value) {
        case 'dashboard': navigate('/heritage-guide'); break;
        case 'bahi-books': navigate('/heritage-guide?tab=bahi-books'); break;
        case 'family-tree': navigate('/heritage-guide?tab=family-tree'); break;
        case 'stories': navigate('/heritage-guide?tab=stories'); break;
        case 'search': navigate('/heritage-guide?tab=search'); break;
        case 'rituals': navigate('/heritage-guide?tab=rituals'); break;
        case 'trees': navigate('/heritage-guide?tab=trees'); break;
        case 'services': navigate('/heritage-guide?tab=services'); break;
        case 'earnings': navigate('/heritage-guide?tab=earnings'); break;
        case 'alerts': navigate('/heritage-guide?tab=alerts'); break;
      }
    } else if (isServiceProvider()) {
      switch (value) {
        case 'dashboard': navigate('/service-provider/dashboard'); break;
        case 'add-on-services': navigate('/service-provider/add-on-services'); break;
        case 'requests': navigate('/service-provider/add-on-services/requests'); break;
        case 'availability': navigate('/service-provider/add-on-services/availability'); break;
        case 'bookings': navigate('/service-provider/bookings'); break;
        case 'ratings': navigate('/service-provider/ratings'); break;
        case 'payments': navigate('/service-provider/payments'); break;
      }
    }
  }, [navigate, isUser, isHeritageGuide, isServiceProvider]);

  return {
    isMenuOpen,
    setIsMenuOpen,
    isBookRitualModalOpen,
    setIsBookRitualModalOpen,
    isEditProfileModalOpen,
    setIsEditProfileModalOpen,
    activeTab,
    handleTabChange,
    handleLogout,
    currentRole,
    user,
    isLoggingOut,
    isUser,
    isHeritageGuide,
    isServiceProvider,
  };
};