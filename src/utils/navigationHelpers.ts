/**
 * Navigation Helper Utilities
 * 
 * This file contains helper functions for working with the navigation system
 * and troubleshooting issues with route changes and page loading.
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Maps a route path to its corresponding page ID in the portal configuration
 */
export const getPageIdFromRoute = (route: string): string => {
  const routeMap: Record<string, string> = {
    '/user': 'user-dashboard',
    '/explore': 'explore-my-roots',
    '/vault': 'preserve-my-family',
    '/celebrates-culture': 'celebrate-culture',
    '/my-rituals': 'user-rituals',
    '/ritual-confirmation': 'ritual-confirmation',
    '/heritage-guide': 'heritage-guide-dashboard',
    '/service-provider/dashboard': 'service-provider-dashboard',
    '/service-provider/my-services': 'service-provider-my-services',
  };

  return routeMap[route] || 'not-found';
};

/**
 * Returns the default route for a given user role
 */
export const getDefaultRouteForRole = (role: string): string => {
  switch (role) {
    case 'user': return '/user';
    case 'heritage-guide': return '/heritage-guide';
    case 'service-provider': return '/service-provider/dashboard';
    default: return '/user';
  }
};

/**
 * A hook to log route changes for debugging purposes
 */
export const useRouteLogger = (componentName: string) => {
  const location = useLocation();

  useEffect(() => {
    // Route logging disabled in production
  }, [location.pathname, componentName]);
};

/**
 * A function to debug current portal configuration
 */
export const debugPortalConfig = (config: any, currentRoute: string) => {
  if (!config) {
    // Debug logging disabled in production
    return;
  }

  // Debug logging disabled in production
};
