import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { resolvePortal, getPageByRoute, ResolvedPortal, PortalPage } from './resolvePortal';

interface PortalContextType {
  portal: ResolvedPortal | null;
  currentPage: PortalPage | null;
  isLoading: boolean;
  error: string | null;
  theme: Record<string, string>;
  openModal: (modalId: string, props?: Record<string, any>) => void;
  closeModal: () => void;
  activeModal: { id: string; props: Record<string, any> } | null;
  setCurrentRoute: (route: string) => void;
}

const PortalContext = createContext<PortalContextType | undefined>(undefined);

interface PortalProviderProps {
  children: ReactNode;
}

export const PortalProvider: React.FC<PortalProviderProps> = ({ children }) => {
  const [portal, setPortal] = useState<ResolvedPortal | null>(null);
  const [currentPage, setCurrentPage] = useState<PortalPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<{ id: string; props: Record<string, any> } | null>(null);
  const [currentRoute, setCurrentRoute] = useState<string>('');
  
  const location = useLocation();
  
  // Safe role detection that doesn't depend on AuthContext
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
      path.startsWith('/celebrates-culture') ||
      path.startsWith('/knowledge-hub')
    ) {
      return 'user';
    }
    
    return null;
  };
  
  const currentRole = detectRoleFromRoute();

  // Load portal configuration
  useEffect(() => {
    const loadPortal = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Ensure we have a valid role
        if (!currentRole) {
          setError('No user role detected');
          return;
        }

        // For now, use hindu as default community
        // In production, this would come from user profile
        const identity = `${currentRole}@hindu`;
        
        const resolvedPortal = await resolvePortal(identity);
        setPortal(resolvedPortal);

        // Apply theme to CSS custom properties
        const root = document.documentElement;
        Object.entries(resolvedPortal.theme).forEach(([key, value]) => {
          root.style.setProperty(`--portal-${key}`, value);
        });

      } catch (err) {
        console.error('Failed to load portal:', err);
        setError(err instanceof Error ? err.message : 'Failed to load portal configuration');
      } finally {
        setIsLoading(false);
      }
    };

    if (currentRole) {
      loadPortal();
    }
  }, [currentRole]);

  // Update current page when route changes
  useEffect(() => {
    if (portal) {
      const routeToUse = currentRoute || location.pathname;
      const page = getPageByRoute(portal.config, routeToUse);

      setCurrentPage(page);
      
      // Initialize the current route if it's not set yet
      if (!currentRoute && location.pathname) {
        setCurrentRoute(location.pathname);
      }
    }
  }, [portal, location.pathname, currentRoute]);

  // Modal management functions
  const openModal = (modalId: string, props: Record<string, any> = {}) => {
    setActiveModal({ id: modalId, props });
  };

  const closeModal = () => {
    setActiveModal(null);
  };

  // Prepare theme object for components
  const theme = portal ? {
    primary: portal.theme.primary,
    accent: portal.theme.accent,
    background: portal.theme.background,
    surface: portal.theme.surface,
    text: portal.theme.text,
    textMuted: portal.theme.textMuted
  } : {};

  const value: PortalContextType = {
    portal,
    currentPage,
    isLoading,
    error,
    theme,
    openModal,
    closeModal,
    activeModal,
    setCurrentRoute
  };

  return (
    <PortalContext.Provider value={value}>
      {children}
    </PortalContext.Provider>
  );
};

export const usePortal = (): PortalContextType => {
  const context = useContext(PortalContext);
  if (context === undefined) {
    throw new Error('usePortal must be used within a PortalProvider');
  }
  return context;
};

// Hook to get current theme
export const usePortalTheme = () => {
  const { theme } = usePortal();
  return theme;
};

// Hook to get modal functions
export const usePortalModal = () => {
  const { openModal, closeModal, activeModal } = usePortal();
  return { openModal, closeModal, activeModal };
};