import React from "react";
import { Link } from "react-router-dom";
import { usePermissions } from "@/contexts/PermissionsContext";
import { FEATURES } from "@/config/permissionConfig";

interface HeaderNavigationProps {
  activeTab: string;
  handleTabChange: (value: string) => void;
  isUser: () => boolean;
  isHeritageGuide: () => boolean;
  isServiceProvider: () => boolean;
}

export const useHeaderNavigation = ({
  activeTab,
  handleTabChange,
  isUser,
  isHeritageGuide,
  isServiceProvider,
}: HeaderNavigationProps) => {
  // Check if user has ritual booking permission (for Celebrate Culture tab)
  const { hasPermission, loading: permissionsLoading } = usePermissions();
  const hasRitualBookingPermission = !permissionsLoading && hasPermission(FEATURES.RITUAL_BOOKING, 'read');

  const renderNavigation = () => {
    if (isUser()) {
      // Filter tabs based on permissions
      const baseTabs = ['dashboard', 'explore', 'vault', 'timeline', 'culture', 'knowledge'];
      const visibleTabs = baseTabs.filter(tab => {
        if (tab === 'culture') return hasRitualBookingPermission;
        return true;
      });

      return (
        <nav className="flex items-center" style={{ gap: '24px' }}>
          {visibleTabs.map((tab) => {
            const labels = {
              dashboard: 'Dashboard',
              explore: 'Explore My Roots',
              vault: 'Preserve My Family',
              culture: 'Celebrate Culture',
              knowledge: 'Knowledge Hub'
            };
            
            return (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                style={{
                  fontFamily: 'Inter',
                  fontWeight: '500',
                  fontSize: '14px',
                  color: activeTab === tab ? 'hsl(var(--nav-link-active))' : 'hsl(var(--nav-link-color))',
                  borderBottom: activeTab === tab ? '2px solid hsl(var(--nav-link-active))' : 'none',
                  paddingBottom: '4px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (activeTab !== tab) {
                    (e.target as HTMLElement).style.color = 'hsl(82 20% 35%)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== tab) {
                    (e.target as HTMLElement).style.color = 'hsl(var(--nav-link-color))';
                  }
                }}
              >
                {labels[tab as keyof typeof labels]}
              </button>
            );
          })}
        </nav>
      );
    } else if (isHeritageGuide()) {
      const heritageGuideTabs = [
        { key: 'dashboard', label: 'Dashboard' },
        { key: 'bahi-books', label: 'My Bahis' },
        { key: 'rituals', label: 'Rituals' },
        { key: 'stories', label: 'Stories' },
        { key: 'trees', label: 'Trees' },
        { key: 'services', label: 'Services' },
        { key: 'earnings', label: 'Earnings' },
        { key: 'alerts', label: 'Alerts' },
        { key: 'search', label: 'Search' }
      ];

      return (
        <nav className="flex items-center" style={{ gap: '24px' }}>
          {heritageGuideTabs.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => handleTabChange(key)}
              style={{
                fontFamily: 'Inter',
                fontWeight: '500',
                fontSize: '14px',
                color: activeTab === key ? 'hsl(var(--nav-link-active))' : 'hsl(var(--nav-link-color))',
                borderBottom: activeTab === key ? '2px solid hsl(var(--nav-link-active))' : 'none',
                paddingBottom: '4px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== key) {
                  (e.target as HTMLElement).style.color = 'hsl(82 20% 35%)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== key) {
                  (e.target as HTMLElement).style.color = 'hsl(var(--nav-link-color))';
                }
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      );
    } else if (isServiceProvider()) {
      const serviceProviderTabs = [
        { key: 'dashboard', label: 'Dashboard' },
        { key: 'services', label: 'My Services' },
        { key: 'bookings', label: 'Bookings' },
        { key: 'ratings', label: 'Ratings' },
        { key: 'earnings', label: 'Earnings' }
      ];

      return (
        <nav className="flex items-center" style={{ gap: '24px' }}>
          {serviceProviderTabs.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => handleTabChange(key)}
              style={{
                fontFamily: 'Inter',
                fontWeight: '500',
                fontSize: '14px',
                color: activeTab === key ? 'hsl(var(--nav-link-active))' : 'hsl(var(--nav-link-color))',
                borderBottom: activeTab === key ? '2px solid hsl(var(--nav-link-active))' : 'none',
                paddingBottom: '4px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                if (activeTab !== key) {
                  (e.target as HTMLElement).style.color = 'hsl(82 20% 35%)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== key) {
                  (e.target as HTMLElement).style.color = 'hsl(var(--nav-link-color))';
                }
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      );
    }
    return null;
  };

  const renderMobileNavigation = () => {
    if (isUser()) {
      return (
        <>
          <Link to="/user" className="text-foreground hover:text-primary transition-colors font-medium">
            Dashboard
          </Link>
          <Link to="/explore" className="text-foreground hover:text-primary transition-colors font-medium">
            Explore Roots
          </Link>
          <Link to="/vault" className="text-foreground hover:text-primary transition-colors font-medium">
            Family Vault
          </Link>
          {hasRitualBookingPermission && (
            <Link to="/celebrates-culture" className="text-foreground hover:text-primary transition-colors font-medium">
              Celebrate Culture
            </Link>
          )}
          <Link to="/knowledge-hub" className="text-foreground hover:text-primary transition-colors font-medium">
            Knowledge Hub
          </Link>
        </>
      );
    } else if (isHeritageGuide()) {
      const heritageGuideTabs = [
        { key: 'dashboard', label: 'Dashboard', path: '/heritage-guide' },
        { key: 'bahi-books', label: 'My Bahis' },
        { key: 'rituals', label: 'Rituals' },
        { key: 'stories', label: 'Stories' },
        { key: 'trees', label: 'Trees' },
        { key: 'services', label: 'Services' },
        { key: 'earnings', label: 'Earnings' },
        { key: 'alerts', label: 'Alerts' }
      ];

      return (
        <>
          {heritageGuideTabs.map(({ key, label, path }) => (
            path ? (
              <Link key={key} to={path} className="text-foreground hover:text-primary transition-colors font-medium">
                {label}
              </Link>
            ) : (
              <button 
                key={key}
                onClick={() => handleTabChange(key)} 
                className="text-foreground hover:text-primary transition-colors font-medium text-left"
              >
                {label}
              </button>
            )
          ))}
        </>
      );
    } else if (isServiceProvider()) {
      const serviceProviderLinks = [
        { path: '/service-provider/dashboard', label: 'Dashboard' },
        { path: '/service-provider/my-services', label: 'My Services' },
        { path: '/service-provider/bookings', label: 'Bookings' },
        { path: '/service-provider/ratings', label: 'Ratings' },
        { path: '/service-provider/earnings', label: 'Earnings' }
      ];

      return (
        <>
          {serviceProviderLinks.map(({ path, label }) => (
            <Link key={path} to={path} className="text-foreground hover:text-primary transition-colors font-medium">
              {label}
            </Link>
          ))}
        </>
      );
    }
    return null;
  };

  return {
    renderNavigation,
    renderMobileNavigation,
  };
};

export default useHeaderNavigation;