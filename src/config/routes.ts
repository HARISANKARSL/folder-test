
export type UserRole = 'user' | 'heritage-guide' | 'service-provider';

export interface RouteConfig {
  path: string;
  name: string;
  layout: 'shared' | 'user' | 'heritage-guide' | 'service-provider';
  requiresAuth: boolean;
  role?: UserRole;
  component: string;
  description?: string;
}

export const userRoutes: RouteConfig[] = [
  {
    path: '/user',
    name: 'Dashboard',
    layout: 'user',
    requiresAuth: true,
    role: 'user',
    component: 'Index',
    description: 'Main user dashboard with family insights'
  },
  {
    path: '/explore',
    name: 'Explore Roots',
    layout: 'user',
    requiresAuth: true,
    role: 'user',
    component: 'Explore',
    description: 'Family tree exploration and management'
  },
  {
    path: '/vault',
    name: 'Family Vault',
    layout: 'user',
    requiresAuth: true,
    role: 'user',
    component: 'Vault',
    description: 'Memory storage and sharing'
  },
  {
    path: '/celebrates-culture',
    name: 'Celebrate Culture',
    layout: 'user',
    requiresAuth: true,
    role: 'user',
    component: 'CelebratesCulture',
    description: 'Cultural celebrations and rituals'
  },
  {
    path: '/knowledge-hub',
    name: 'Knowledge Hub',
    layout: 'user',
    requiresAuth: true,
    role: 'user',
    component:'KnowledgeHub',
    description: 'Educational resources and cultural knowledge'
  },
  {
    path: '/my-rituals',
    name: 'My Rituals',
    layout: 'user',
    requiresAuth: true,
    role: 'user',
    component: 'components/ritual/MyRituals',
    description: 'Track and manage ritual bookings'
  },
  {
    path: '/ritual-confirmation',
    name: 'Ritual Confirmation',
    layout: 'user',
    requiresAuth: true,
    role: 'user',
    component: 'components/ritual/RitualConfirmation',
    description: 'Booking confirmation page'
  }
];

export const heritageGuideRoutes: RouteConfig[] = [
  {
    path: '/heritage-guide',
    name: 'Heritage Guide Portal',
    layout: 'heritage-guide',
    requiresAuth: true,
    role: 'heritage-guide',
    component: 'HeritageGuide',
    description: 'Tab-based heritage guide portal'
  }
];

export const serviceProviderRoutes: RouteConfig[] = [
  {
    path: '/service-provider',
    name: 'Service Provider Portal',
    layout: 'service-provider',
    requiresAuth: true,
    role: 'service-provider',
    component: 'service-provider/Dashboard',
    description: 'Service provider portal root'
  },
  {
    path: '/service-provider/dashboard',
    name: 'Dashboard',
    layout: 'service-provider',
    requiresAuth: true,
    role: 'service-provider',
    component: 'service-provider/Dashboard',
    description: 'Service provider overview'
  },
  {
    path: '/service-provider/add-on-services',
    name: 'Add-on Services',
    layout: 'service-provider',
    requiresAuth: true,
    role: 'service-provider',
    component: 'service-provider/MyServices',
    description: 'Add-on service catalog management'
  },
  {
    path: '/service-provider/add-on-services/requests',
    name: 'Service Requests',
    layout: 'service-provider',
    requiresAuth: true,
    role: 'service-provider',
    component: 'service-provider/ServiceRequests',
    description: 'Add-on service requests management'
  },
  {
    path: '/service-provider/add-on-services/availability',
    name: 'Service Availability',
    layout: 'service-provider',
    requiresAuth: true,
    role: 'service-provider',
    component: 'service-provider/ServiceAvailability',
    description: 'Availability management'
  },
  {
    path: '/service-provider/bookings',
    name: 'My Bookings',
    layout: 'service-provider',
    requiresAuth: true,
    role: 'service-provider',
    component: 'service-provider/Bookings',
    description: 'Booking management and calendar'
  },
  {
    path: '/service-provider/ratings',
    name: 'My Ratings',
    layout: 'service-provider',
    requiresAuth: true,
    role: 'service-provider',
    component: 'service-provider/Ratings',
    description: 'Customer feedback and ratings'
  },
  {
    path: '/service-provider/payments',
    name: 'Payments',
    layout: 'service-provider',
    requiresAuth: true,
    role: 'service-provider',
    component: 'service-provider/Earnings',
    description: 'Financial tracking and payouts'
  }
];

export const publicRoutes: RouteConfig[] = [
  {
    path: '/',
    name: 'Login',
    layout: 'shared',
    requiresAuth: false,
    component: 'Login',
    description: 'Unified login for all roles'
  },
  {
    path: '/register',
    name: 'Register',
    layout: 'shared',
    requiresAuth: false,
    component: 'Register',
    description: 'User registration page'
  },
  {
    path: '/verify-account',
    name: 'Verify Account',
    layout: 'shared',
    requiresAuth: false,
    component: 'VerifyAccount',
    description: 'Email verification after registration'
  },
  {
    path: '/forgot-password',
    name: 'Forgot Password',
    layout: 'shared',
    requiresAuth: false,
    component: 'ForgotPassword',
    description: 'Password reset request'
  },
  {
    path: '/confirm-password',
    name: 'Confirm Password',
    layout: 'shared',
    requiresAuth: false,
    component: 'ConfirmPassword',
    description: 'Set new password after reset'
  },
  {
    path: '/verify-otp',
    name: 'OTP Verification',
    layout: 'shared',
    requiresAuth: false,
    component: 'OtpVerification',
    description: 'OTP verification screen for authentication'
  },
  {
    path: '/otp-login',
    name: 'OTP Login',
    layout: 'shared',
    requiresAuth: false,
    component: 'OtpLogin',
    description: 'Mobile OTP login flow'
  }
];

// Error Routes
export const errorRoutes: RouteConfig[] = [
  {
    path: '*',
    name: 'Not Found',
    layout: 'shared',
    requiresAuth: false,
    component: 'NotFound',
    description: '404 error page'
  }
];

// All routes combined
export const allRoutes: RouteConfig[] = [
  ...publicRoutes,
  ...userRoutes,
  ...heritageGuideRoutes,
  ...serviceProviderRoutes,
  ...errorRoutes
];

// Route utilities
export const getRoutesByRole = (role: UserRole): RouteConfig[] => {
  switch (role) {
    case 'user':
      return userRoutes;
    case 'heritage-guide':
      return heritageGuideRoutes;
    case 'service-provider':
      return serviceProviderRoutes;
    default:
      return [];
  }
};

export const getRouteConfig = (path: string): RouteConfig | undefined => {
  return allRoutes.find(route => route.path === path);
};

export const isProtectedRoute = (path: string): boolean => {
  const route = getRouteConfig(path);
  return route?.requiresAuth || false;
};

export const getDefaultRouteForRole = (role: UserRole): string => {
  switch (role) {
    case 'user':
      return '/user';
    case 'heritage-guide':
      return '/heritage-guide';
    case 'service-provider':
      return '/service-provider/dashboard';
    default:
      return '/';
  }
};