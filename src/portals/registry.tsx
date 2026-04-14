import React from 'react';

// Import existing components - current hybrid architecture
import FamilyTreeWidget from '@/components/dashboard/widgets/FamilyTreeWidget';
import RecentRitualsWidget from '@/components/dashboard/widgets/RecentRitualsWidget';
import UpcomingRitualWidget from '@/components/dashboard/widgets/UpcomingRitualWidget';
import VaultCarouselWidget from '@/components/dashboard/widgets/VaultCarouselWidget';
import CommunityWidget from '@/components/dashboard/widgets/CommunityWidget';
import FaithTrackerWidget from '@/components/dashboard/widgets/FaithTrackerWidget';
import LearningWidget from '@/components/dashboard/widgets/LearningWidget';
import AlertsWidget from '@/components/dashboard/widgets/AlertsWidget';
import HeroSection from '@/components/dashboard/HeroSection';
import FeaturedStories from '@/components/dashboard/FeaturedStories';

// Import layout components
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ServiceProviderCustomizableDashboard from '@/components/dashboard/ServiceProviderCustomizableDashboard';

// Import existing page components to preserve functionality
import Vault from '@/pages/Vault';
import Explore from '@/pages/Explore';
import CelebratesCulture from '@/pages/CelebratesCulture';
import MyRituals from '@/components/ritual/MyRituals';
import RitualConfirmation from '@/components/ritual/RitualConfirmation';

// Import heritage guide components
import MIUIHeritageDashboard from '@/components/heritage-guide/MIUIHeritageDashboard';
import HeritageGuideTabLayout from '@/components/heritage-guide/HeritageGuideTabLayout';

// Import service provider components
import MIUIServiceProviderDashboard from '@/components/service-provider/MIUIServiceProviderDashboard';
import MIUIMyServices from '@/components/service-provider/MIUIMyServices';
import MIUIBookings from '@/components/service-provider/MIUIBookings';
import MIUIRatings from '@/components/service-provider/MIUIRatings';
import MIUIServiceProviderEarnings from '@/components/service-provider/MIUIServiceProviderEarnings';

// Import service provider widgets
import SPStatsOverviewWidget from '@/components/service-provider/widgets/SPStatsOverviewWidget';
import SPTodaysBookingsWidget from '@/components/service-provider/widgets/SPTodaysBookingsWidget';
import SPRecentActivityWidget from '@/components/service-provider/widgets/SPRecentActivityWidget';
import SPQuickActionsWidget from '@/components/service-provider/widgets/SPQuickActionsWidget';
import SPPerformanceStatsWidget from '@/components/service-provider/widgets/SPPerformanceStatsWidget';
import SPFestivalAlertWidget from '@/components/service-provider/widgets/SPFestivalAlertWidget';
import SPTopServiceAreasWidget from '@/components/service-provider/widgets/SPTopServiceAreasWidget';

// Import heritage guide widgets
import HGStatsOverviewWidget from '@/components/heritage-guide/widgets/HGStatsOverviewWidget';
import HGQuickActionsWidget from '@/components/heritage-guide/widgets/HGQuickActionsWidget';
import HGRecentActivityWidget from '@/components/heritage-guide/widgets/HGRecentActivityWidget';
import HGUpcomingEventsWidget from '@/components/heritage-guide/widgets/HGUpcomingEventsWidget';
import HGDashboardPage from '@/components/heritage-guide/widgets/HGDashboardPage';
import HGBahiBookGrid from '@/components/heritage-guide/widgets/HGBahiBookGrid';
import HGBahiActions from '@/components/heritage-guide/widgets/HGBahiActions';
import HGBahiOCRStatus from '@/components/heritage-guide/widgets/HGBahiOCRStatus';
import HGRitualsUpcoming from '@/components/heritage-guide/widgets/HGRitualsUpcoming';
import HGRitualsActive from '@/components/heritage-guide/widgets/HGRitualsActive';
import HGRitualsCompleted from '@/components/heritage-guide/widgets/HGRitualsCompleted';
import HGStoriesPending from '@/components/heritage-guide/widgets/HGStoriesPending';
import HGStoriesPublished from '@/components/heritage-guide/widgets/HGStoriesPublished';
import HGStoriesDraft from '@/components/heritage-guide/widgets/HGStoriesDraft';
import HGVerifiedTrees from '@/components/heritage-guide/widgets/HGVerifiedTrees';
import HGPendingTrees from '@/components/heritage-guide/widgets/HGPendingTrees';
import HGMerges from '@/components/heritage-guide/widgets/HGMerges';

// Import My Services widgets
import SPServiceListWidget from '@/components/service-provider/widgets/SPServiceListWidget';
import SPMyServicesPage from '@/components/service-provider/widgets/SPMyServicesPage';
import SPAddServiceModal from '@/components/service-provider/widgets/SPAddServiceModal';

// Future modal components (to be implemented)
import AddMemberModal from '@/components/explore/AddMemberModal';
import RitualBookingModal from '@/components/ritual/RitualBookingModal';

export interface WidgetComponent {
  component: React.ComponentType<any>;
  defaultProps?: Record<string, any>;
}

export interface ModalComponent {
  component: React.ComponentType<any>;
  defaultProps?: Record<string, any>;
}

export interface LayoutComponent {
  component: React.ComponentType<any>;
  defaultProps?: Record<string, any>;
}

// Widget Registry - Maps widget keys to components
export const widgetRegistry: Record<string, WidgetComponent> = {
  // Hero and content sections
  'hero-section': {
    component: HeroSection,
    defaultProps: { isNewUser: false, userName: 'Devotee' }
  },
  // 'featured-stories': {
  //   component: FeaturedStories,
  //   defaultProps: {}
  // },
  
  // User Dashboard Widgets
  'family-tree-widget': {
    component: FamilyTreeWidget,
    defaultProps: { membersCount: 26, generations: 5 }
  },
  'recent-rituals-widget': {
    component: RecentRitualsWidget,
    defaultProps: { recent: [] }
  },
  'upcoming-ritual-widget': {
    component: UpcomingRitualWidget,
    defaultProps: { next: null }
  },
  'vault-carousel-widget': {
    component: VaultCarouselWidget,
    defaultProps: { items: [] }
  },
  'community-widget': {
    component: CommunityWidget,
    defaultProps: {}
  },
  'faith-tracker-widget': {
    component: FaithTrackerWidget,
    defaultProps: {}
  },
  'learning-widget': {
    component: LearningWidget,
    defaultProps: {}
  },
  'alerts-widget': {
    component: AlertsWidget,
    defaultProps: {}
  },

  // Heritage Guide Components
  'miui-heritage-dashboard': {
    component: MIUIHeritageDashboard,
    defaultProps: {}
  },
  'heritage-guide-tabs': {
    component: HeritageGuideTabLayout,
    defaultProps: {}
  },

  // Heritage Guide Widgets
  'HGStatsOverview': { component: HGStatsOverviewWidget },
  'HGRecentActivity': { component: HGRecentActivityWidget },
  'HGUpcomingEvents': { component: HGUpcomingEventsWidget },
  'HGQuickActions': { component: HGQuickActionsWidget },
  'HGDashboardPage': { component: HGDashboardPage },
  
  // Heritage Guide - Bahi Books
  'HGBahiBookGrid': { component: HGBahiBookGrid },
  'HGBahiActions': { component: HGBahiActions },
  'HGBahiOCRStatus': { component: HGBahiOCRStatus },
  
  // Heritage Guide - Rituals
  'HGRitualsUpcoming': { component: HGRitualsUpcoming },
  'HGRitualsActive': { component: HGRitualsActive },
  'HGRitualsCompleted': { component: HGRitualsCompleted },
  
  // Heritage Guide - Stories
  'HGStoriesPending': { component: HGStoriesPending },
  'HGStoriesPublished': { component: HGStoriesPublished },
  'HGStoriesDraft': { component: HGStoriesDraft },
  
  // Heritage Guide - Trees
  'HGVerifiedTrees': { component: HGVerifiedTrees },
  'HGPendingTrees': { component: HGPendingTrees },
  'HGMerges': { component: HGMerges },

  // Service Provider Widgets
  'SPStatsOverview': {
    component: SPStatsOverviewWidget,
    defaultProps: {}
  },
  'SPTodaysBookings': {
    component: SPTodaysBookingsWidget,
    defaultProps: {}
  },
  'SPRecentActivity': {
    component: SPRecentActivityWidget,
    defaultProps: {}
  },
  'SPQuickActions': {
    component: SPQuickActionsWidget,
    defaultProps: {}
  },
  'SPPerformanceStats': {
    component: SPPerformanceStatsWidget,
    defaultProps: {}
  },
  'SPFestivalAlert': {
    component: SPFestivalAlertWidget,
    defaultProps: {}
  },
  'SPTopServiceAreas': {
    component: SPTopServiceAreasWidget,
    defaultProps: {}
  },

  // My Services Widgets
  'SPServiceList': {
    component: SPServiceListWidget,
    defaultProps: {}
  },
  'SPMyServicesPage': {
    component: SPMyServicesPage,
    defaultProps: {}
  },

  // Bookings Widgets
  'SPBookingsPage': {
    component: React.lazy(() => import('../components/service-provider/widgets/SPBookingsPage')),
    defaultProps: {}
  },

  // Service Provider Pages (Legacy MIUI Components)
  'NEW-sp-dashboard': {
    component: MIUIServiceProviderDashboard,
    defaultProps: {}
  },
  'NEW-sp-services': {
    component: MIUIMyServices,
    defaultProps: {}
  },
  'NEW-sp-bookings': {
    component: MIUIBookings,
    defaultProps: {}
  },
  'NEW-sp-ratings': {
    component: MIUIRatings,
    defaultProps: {}
  },
  'NEW-sp-earnings': {
    component: MIUIServiceProviderEarnings,
    defaultProps: {}
  },

  // Existing page components preserved as widgets
  'vault-page': {
    component: Vault,
    defaultProps: {}
  },
  'explore-page': {
    component: Explore,
    defaultProps: {}
  },
  'celebrates-culture-page': {
    component: CelebratesCulture,
    defaultProps: {}
  },
  'my-rituals-page': {
    component: MyRituals,
    defaultProps: {}
  },
  'ritual-confirmation-page': {
    component: RitualConfirmation,
    defaultProps: {}
  },

  // Placeholder widgets for NEW-* entries
  'NEW-hero-banner': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Hero Banner Component</div>,
    defaultProps: {}
  },
  'NEW-login-form': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Login Form Component</div>,
    defaultProps: {}
  },
  'NEW-explore-hero': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Explore Hero Component</div>,
    defaultProps: {}
  },
  'NEW-family-tree-canvas': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Family Tree Canvas Component</div>,
    defaultProps: {}
  },
  'NEW-lineage-breadcrumb': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Lineage Breadcrumb Component</div>,
    defaultProps: {}
  },
  'NEW-vault-controls': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Vault Controls Component</div>,
    defaultProps: {}
  },
  'NEW-memory-grid': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Memory Grid Component</div>,
    defaultProps: {}
  },
  'NEW-vault-modals': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Vault Modals Component</div>,
    defaultProps: {}
  },
  'NEW-culture-hero': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Culture Hero Component</div>,
    defaultProps: {}
  },
  'NEW-temple-explorer': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Temple Explorer Component</div>,
    defaultProps: {}
  },
  'NEW-blessing-wall': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Blessing Wall Component</div>,
    defaultProps: {}
  },
  'NEW-user-rituals': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">User Rituals Component</div>,
    defaultProps: {}
  },
  'NEW-ritual-confirmation': {
    component: () => <div className="p-4 bg-heritage-sage rounded-lg">Ritual Confirmation Component</div>,
    defaultProps: {}
  },
};

// Modal Registry - Maps modal keys to components
export const modalRegistry: Record<string, ModalComponent> = {
  'add-family-member': {
    component: AddMemberModal,
    defaultProps: {}
  },
  'book-ritual': {
    component: RitualBookingModal,
    defaultProps: {}
  },
  'sp-add-service': {
    component: SPAddServiceModal,
    defaultProps: {}
  },
  // Add more modals as needed
};

// Layout Registry - Maps layout keys to components
export const layoutRegistry: Record<string, LayoutComponent> = {
  'hindu-header': {
    component: Header,
    defaultProps: {}
  },
  'hindu-footer': {
    component: Footer,
    defaultProps: {}
  },
  'sp-customizable-dashboard': {
    component: ServiceProviderCustomizableDashboard,
    defaultProps: {}
  },
  // Add more layout components as needed
};

// Helper function to get a widget component
export const getWidget = (widgetId: string): WidgetComponent | null => {
  return widgetRegistry[widgetId] || null;
};

// Helper function to get a modal component
export const getModal = (modalId: string): ModalComponent | null => {
  return modalRegistry[modalId] || null;
};

// Helper function to get a layout component
export const getLayout = (layoutId: string): LayoutComponent | null => {
  return layoutRegistry[layoutId] || null;
};

// Import user widget preferences
import userWidgetPreferencesData from '@/data/userWidgetPreferences.json';

// Widget preference types
export interface WidgetPreference {
  id: string;
  widgetName: string;
  category: 'family' | 'spiritual' | 'heritage' | 'community' | 'personal';
  isVisible: boolean;
  displayOrder: number;
  colSpan?: 1 | 2 | 3;
  customSettings: {
    theme: string;
    size: 'small' | 'medium' | 'large' | 'full-width';
  };
}

export interface UserWidgetPreferences {
  userId: string;
  religion: string;
  hasCustomPreferences: boolean;
  preferencesVersion: number;
  availableWidgets: WidgetPreference[];
}

// Get user widget preferences from local JSON
export const getUserWidgets = (userId: string): UserWidgetPreferences => {
  const preferences = userWidgetPreferencesData.users as Record<string, UserWidgetPreferences>;

  // First check localStorage for custom user preferences
  let loadedPreferences: UserWidgetPreferences;
  try {
    const storageKey = `pvj:widget-prefs:${userId}`;
    const storedPrefs = localStorage.getItem(storageKey);
    if (storedPrefs) {
      loadedPreferences = JSON.parse(storedPrefs);
    } else {
      loadedPreferences = preferences[userId] || preferences['default'];
    }
  } catch (error) {
    console.error('Failed to load user preferences from localStorage:', error);
    loadedPreferences = preferences[userId] || preferences['default'];
  }

  // Filter to only show Vault and Spiritual Lineage widgets
  const allowedWidgets = ['vault-carousel-widget', 'family-tree-widget', 'recent-rituals-widget', 'upcoming-ritual-widget'];
  const filteredWidgets = loadedPreferences.availableWidgets.filter(
    w => allowedWidgets.includes(w.id)
  );

  return {
    ...loadedPreferences,
    availableWidgets: filteredWidgets
  };
};

// Save user widget preferences to localStorage
export const saveUserWidgets = (userId: string, preferences: UserWidgetPreferences): void => {
  try {
    const storageKey = `pvj:widget-prefs:${userId}`;
    localStorage.setItem(storageKey, JSON.stringify(preferences));
  } catch (error) {
    console.error('Failed to save user preferences to localStorage:', error);
  }
};

// Toggle widget visibility
export const toggleWidgetVisibility = (userId: string, widgetId: string): UserWidgetPreferences => {
  const preferences = getUserWidgets(userId);
  const updatedWidgets = preferences.availableWidgets.map(widget =>
    widget.id === widgetId
      ? { ...widget, isVisible: !widget.isVisible }
      : widget
  );

  const updatedPreferences = {
    ...preferences,
    hasCustomPreferences: true,
    availableWidgets: updatedWidgets
  };

  saveUserWidgets(userId, updatedPreferences);
  return updatedPreferences;
};

// Update widget display order
export const updateWidgetOrder = (userId: string, widgetIds: string[]): UserWidgetPreferences => {
  const preferences = getUserWidgets(userId);
  const widgetMap = new Map(preferences.availableWidgets.map(w => [w.id, w]));

  const updatedWidgets = widgetIds.map((id, index) => {
    const widget = widgetMap.get(id);
    return widget ? { ...widget, displayOrder: index + 1 } : null;
  }).filter(Boolean) as WidgetPreference[];

  const updatedPreferences = {
    ...preferences,
    hasCustomPreferences: true,
    availableWidgets: updatedWidgets
  };

  saveUserWidgets(userId, updatedPreferences);
  return updatedPreferences;
};

// Update widget custom settings
export const updateWidgetSettings = (
  userId: string,
  widgetId: string,
  settings: Partial<WidgetPreference['customSettings']>
): UserWidgetPreferences => {
  const preferences = getUserWidgets(userId);
  const updatedWidgets = preferences.availableWidgets.map(widget =>
    widget.id === widgetId
      ? { ...widget, customSettings: { ...widget.customSettings, ...settings } }
      : widget
  );

  const updatedPreferences = {
    ...preferences,
    hasCustomPreferences: true,
    availableWidgets: updatedWidgets
  };

  saveUserWidgets(userId, updatedPreferences);
  return updatedPreferences;
};