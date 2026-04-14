import React, { useEffect, useState } from 'react';
import { usePortal } from '@/portals/PortalProvider';
import { useReligion } from '@/contexts/ReligionContext';
import { getWidget, getUserWidgets, toggleWidgetVisibility as toggleWidgetVisibilityInRegistry, updateWidgetOrder, UserWidgetPreferences, WidgetPreference } from '@/portals/registry';
import { PortalSection } from '@/portals/resolvePortal';
import { useThemeColors } from '@/hooks/useThemeColors';
import { LayoutProvider, useDashboardLayout } from '@/portals/LayoutProvider';
import { useAuth } from '@/contexts/AuthContext';
import { usePermissions } from '@/contexts/PermissionsContext';
import { FEATURES } from '@/config/permissionConfig';
import HeroSection from '../dashboard/HeroSection';
import DashboardBanner from '../heritage-guide/DashboardBanner';
import { Skeleton } from '@/components/ui/skeleton';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import DraggableWidget from '@/components/dashboard/DraggableWidget';
import { useLocation } from 'react-router-dom';
import { CustomizationHeader } from '../dashboard/CustomizationHeader';
import { useToast } from '@/hooks/use-toast';

// Widget ID to Feature Code mapping for permission checks
const WIDGET_PERMISSION_MAP: Record<string, string> = {
  'family-tree-widget': FEATURES.USER_FAMILY_TREE,
  'recent-rituals-widget': FEATURES.RITUAL_BOOKING,
  'upcoming-ritual-widget': FEATURES.RITUAL_BOOKING,
  'vault-carousel-widget': FEATURES.VAULT_MANAGEMENT,
  'faith-tracker-widget': FEATURES.RITUAL_BOOKING,
  'community-widget': FEATURES.DASHBOARD_VIEW,
  'learning-widget': FEATURES.DASHBOARD_VIEW,
  'alerts-widget': FEATURES.DASHBOARD_VIEW,
};

interface DashboardProps {
  className?: string;
}

const DashboardContent: React.FC<DashboardProps> = ({ className = '' }) => {
  const { currentPage, isLoading: isPortalLoading, error: portalError, setCurrentRoute } = usePortal();
  const location = useLocation();
  const { adaptation, religion } = useReligion();
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const { layout, reorderWidgets } = useDashboardLayout();
  const { toast } = useToast();

  // Helper function to check if user has permission for a widget
  const hasWidgetPermission = (widgetId: string): boolean => {
    const featureCode = WIDGET_PERMISSION_MAP[widgetId];
    // If no permission mapping exists, show the widget by default
    if (!featureCode) return true;
    return hasPermission(featureCode, 'read');
  };

  // Load user widget preferences from registry
  const [userPreferences, setUserPreferences] = useState<UserWidgetPreferences | null>(null);

  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false);
  const [tempPreferences, setTempPreferences] = useState<UserWidgetPreferences | null>(null);

  useEffect(() => {
    if (user?.id) {
      const prefs = getUserWidgets(user.id);
      setUserPreferences(prefs);
    }
  }, [user?.id]);
  
  
  // Function to get the current page ID based on route
  const getCurrentPageId = (route: string): string => {
    switch (route) {
      case '/user': return 'dashboard';
      case '/explore': return 'explore';
      case '/vault': return 'vault';
      case '/celebrates-culture': return 'celebrates-culture';
      case '/my-rituals': return 'my-rituals';
      default: return 'dashboard';
    }
  };

  // Listen for URL changes and update the current route in PortalProvider
  useEffect(() => {
    if (location.pathname) {
      setCurrentRoute(location.pathname);
    }
  }, [location.pathname, currentPage, setCurrentRoute]);

  useThemeColors(religion);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id && userPreferences) {
      const visibleWidgets = userPreferences.availableWidgets
        .filter(w => w.isVisible)
        .sort((a, b) => a.displayOrder - b.displayOrder);

      const oldIndex = visibleWidgets.findIndex(w => w.id === active.id);
      const newIndex = visibleWidgets.findIndex(w => w.id === over.id);

      const reordered = arrayMove(visibleWidgets, oldIndex, newIndex);
      const widgetIds = reordered.map(w => w.id);

      if (user?.id) {
        const updated = updateWidgetOrder(user.id, widgetIds);
        setUserPreferences(updated);
      }
    }
  };

  const handleToggleVisibility = (widgetId: string) => {
    if (user?.id) {
      const updated = toggleWidgetVisibilityInRegistry(user.id, widgetId);
      setUserPreferences(updated);
    }
  };

  // Edit mode handlers
  const handleEnterEditMode = () => {
    if (userPreferences) {
      setTempPreferences(JSON.parse(JSON.stringify(userPreferences))); // Deep copy
      setIsEditMode(true);
    }
  };

  const handleSaveChanges = () => {
    if (user?.id && userPreferences) {
      const storageKey = `pvj:widget-prefs:${user.id}`;
      localStorage.setItem(storageKey, JSON.stringify(userPreferences));
      setIsEditMode(false);
      setTempPreferences(null);
      // Toast removed as per user request - no need to show save confirmation
    }
  };

  const handleCancel = () => {
    if (tempPreferences) {
      setUserPreferences(tempPreferences); // Revert changes
      setIsEditMode(false);
      setTempPreferences(null);
    }
  };

  const handleResetLayout = () => {
    if (user?.id) {
      localStorage.removeItem(`pvj:widget-prefs:${user.id}`);
      const prefs = getUserWidgets(user.id);
      setUserPreferences(prefs);
      // Toast removed as per user request
    }
  };

  const handleUpdateColSpan = (widgetId: string, span: number) => {
    if (userPreferences) {
      const updated = {
        ...userPreferences,
        availableWidgets: userPreferences.availableWidgets.map(w =>
          w.id === widgetId ? { ...w, colSpan: span as 1 | 2 | 3 } : w
        )
      };
      setUserPreferences(updated);
    }
  };

  // This function is correct for non-draggable sections
  const renderSection = (section: PortalSection, index: number) => {
    const widget = getWidget(section.widgetId);
    if (!widget) return null;
// console.warn(`Widget not found: ${section.widgetId}`);
    if (section.widgetId === 'hero-section') {
      const isHeritageGuide = user?.role === 'heritage-guide';
      const Component = isHeritageGuide ? DashboardBanner : HeroSection;
      
      const dynamicProps = {
        userName: user?.name,
        greeting: adaptation.greeting,
        terminology: adaptation.terminology,
      };

      const props = { ...widget.defaultProps, ...section.props, ...dynamicProps };
      return (
        <div key={`section-${index}`}>
          <Component {...props} />
        </div>
      );
    }
    
    const Component = widget.component;
    const props = { ...widget.defaultProps, ...section.props };
    return (
      <div key={`section-${index}`}>
        <Component {...props} />
      </div>
    );
  };

  if (isPortalLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (portalError) {
    return <div className="text-center text-destructive">Error loading dashboard content: {portalError}</div>;
  }
  
  if (!currentPage) {
    return (
      <div className="text-center text-amber-600 p-6 border border-amber-300 rounded-lg bg-amber-50">
        <h2 className="text-lg font-semibold mb-2">Page Not Found</h2>
        <p>Could not find a page configuration for route: {location.pathname}</p>
        <p className="mt-4 text-sm">Please check the portal configuration and route definitions.</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {currentPage.sections?.map(renderSection)}
      
      {/* Dynamic Widget Rendering with User Preferences */}
      {currentPage.widgets && currentPage.widgets.length > 0 && userPreferences && (
        <>
          {/* Customization Header */}
          {!isEditMode && (
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold text-primary">Your Dashboard</h2>
              <CustomizationHeader
                isEditMode={isEditMode}
                onEnterEditMode={handleEnterEditMode}
                onSave={handleSaveChanges}
                onCancel={handleCancel}
                onReset={handleResetLayout}
              />
            </div>
          )}

          {isEditMode && (
            <CustomizationHeader
              isEditMode={isEditMode}
              onEnterEditMode={handleEnterEditMode}
              onSave={handleSaveChanges}
              onCancel={handleCancel}
              onReset={handleResetLayout}
            />
          )}

          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <div className="space-y-4 lg:space-y-6">
              <SortableContext
                items={userPreferences.availableWidgets
                  .filter(w => w.isVisible && hasWidgetPermission(w.id))
                  .map(w => w.id)}
                strategy={verticalListSortingStrategy}
              >
                {/* Dynamically render widgets based on user preferences and permissions */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                  {userPreferences.availableWidgets
                    .filter(w => w.isVisible && hasWidgetPermission(w.id))
                    .sort((a, b) => a.displayOrder - b.displayOrder)
                    .map((widgetPref) => {
                      const widget = getWidget(widgetPref.id);
                      if (!widget) return null;

                      const dynamicProps = {
                        userName: user?.name,
                        greeting: adaptation.greeting,
                        terminology: adaptation.terminology,
                      };

                      const isHeroWidget = widgetPref.id === 'hero-section';
                      const isHeritageGuide = user?.role === 'heritage-guide';
                      const Component = isHeroWidget && isHeritageGuide ? DashboardBanner : widget.component;

                      const props = {
                        ...widget.defaultProps,
                        ...dynamicProps,
                        colSpan: widgetPref.colSpan || 1  // Pass colSpan to widget
                      };

                      return (
                        <DraggableWidget
                          key={`${widgetPref.id}-${widgetPref.colSpan || 1}`}
                          id={widgetPref.id}
                          isVisible={widgetPref.isVisible}
                          isEditMode={isEditMode}
                          colSpan={widgetPref.colSpan || 1}
                          onToggleVisibility={handleToggleVisibility}
                          onUpdateColSpan={handleUpdateColSpan}
                          customSettings={widgetPref.customSettings}
                        >
                          <Component {...props} />
                        </DraggableWidget>
                      );
                    })}
                </div>
              </SortableContext>
            </div>
          </DndContext>
        </>
      )}
    </div>
  );
};

// --- Component 2: The Main Wrapper with Loading Logic ---
// This component is the gatekeeper. It ensures all data is loaded before rendering anything else.
const Dashboard: React.FC<DashboardProps> = ({ className = '' }) => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { religion, isLoading: isReligionLoading } = useReligion();

  // THE FIX: Wait until BOTH contexts are ready and have loaded their data.
  if (isAuthLoading || isReligionLoading || !user || !religion) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="container mx-auto space-y-6">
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

  // Now that we have the data, we can safely construct the portal ID.
  const portalId = `${user.role}@${religion}`;

  const defaultWidgets = [
    'family-tree-widget', 'recent-rituals-widget', 'upcoming-ritual-widget',
    'vault-carousel-widget', 'community-widget', 'faith-tracker-widget',
    'learning-widget', 'alerts-widget'
  ];

  return (
    <LayoutProvider portal={portalId} userId={user.id} defaultWidgets={defaultWidgets}>
      <DashboardContent className={className} />
    </LayoutProvider>
  );
};

export default Dashboard;