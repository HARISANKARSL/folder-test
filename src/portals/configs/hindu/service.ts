// Service Provider Portal Configuration
interface PortalConfig {
  id: string;
  role: string;
  religion: string;
  layout: {
    header: string;
    footer: string;
    sidebar: string | null;
    dashboard: string;
  };
  widgets: Array<{
    key: string;
    order: number;
    hidden: boolean;
    colSpan: number;
  }>;
  theme: any;
  navigation: Array<{
    id: string;
    label: string;
    path: string;
    icon: string;
  }>;
  features: {
    customizableDashboard: boolean;
    widgetReordering: boolean;
    themeCustomization: boolean;
    exportData: boolean;
    analytics: boolean;
  };
}

export const serviceProviderConfig: PortalConfig = {
  id: 'service@universal',
  role: 'service-provider',
  religion: 'universal',

  layout: {
    header: 'universal-header',
    footer: 'universal-footer',
    sidebar: null,
    dashboard: 'sp-customizable-dashboard'
  },

  widgets: [
    { key: 'SPStatsOverview', order: 0, hidden: false, colSpan: 3 },
    { key: 'SPTodaysBookings', order: 1, hidden: false, colSpan: 2 },
    { key: 'SPRecentActivity', order: 2, hidden: false, colSpan: 2 },
    { key: 'SPQuickActions', order: 3, hidden: false, colSpan: 1 },
    { key: 'SPPerformanceStats', order: 4, hidden: false, colSpan: 1 },
    { key: 'SPFestivalAlert', order: 5, hidden: false, colSpan: 1 },
    { key: 'SPTopServiceAreas', order: 6, hidden: false, colSpan: 1 }
  ],

  // Universal theme colors - teal green
  theme: {
    primary: '#468b78',
    secondary: '#96aa7c',
    accent: '#468b78',
    muted: 'hsl(160, 20%, 95%)',
    background: 'hsl(0, 0%, 98%)',
    foreground: 'hsl(160, 30%, 10%)',

    cardGradient: 'linear-gradient(135deg, #468b78, #96aa7c)',
    heroGradient: 'linear-gradient(135deg, #3a7566, #468b78)',

    shadows: {
      sm: '0 2px 4px rgba(70, 139, 120, 0.1)',
      md: '0 4px 6px rgba(70, 139, 120, 0.1)',
      lg: '0 10px 15px rgba(70, 139, 120, 0.1)'
    }
  },

  navigation: [
    { id: 'dashboard', label: 'Dashboard', path: '/service-provider/dashboard', icon: 'LayoutDashboard' },
    { id: 'add-on-services', label: 'Add on Service', path: '/service-provider/add-on-services', icon: 'Package' },
    { id: 'bookings', label: 'My Bookings', path: '/service-provider/bookings', icon: 'Calendar' },
    { id: 'payments', label: 'Payments', path: '/service-provider/payments', icon: 'IndianRupee' }
  ],

  features: {
    customizableDashboard: true,
    widgetReordering: true,
    themeCustomization: true,
    exportData: true,
    analytics: true
  }
};