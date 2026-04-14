// Feature flags for service provider portal
// Production default: false for safe rollout
export const USE_NEW_SP = process.env.NODE_ENV === 'production' ? false : true;

export const FEATURE_FLAGS = {
  // Service Provider flags
  USE_NEW_SP_DASHBOARD: USE_NEW_SP,
  USE_NEW_SP_SERVICES: process.env.NODE_ENV === 'production' ? false : true, // Enable for My Services development
  USE_NEW_SP_BOOKINGS: process.env.NODE_ENV === 'production' ? false : true, // Enable for Bookings development
  USE_NEW_SP_RATINGS: process.env.NODE_ENV === 'production' ? false : true, // Enable for Ratings development
  USE_NEW_SP_EARNINGS: process.env.NODE_ENV === 'production' ? false : true, // Enable for Earnings development
  
  // Heritage Guide flags
  USE_NEW_HG_DASHBOARD: process.env.NODE_ENV === 'production' ? false : true,
  USE_NEW_HG_BAHI: process.env.NODE_ENV === 'production' ? false : true,
  USE_NEW_HG_RITUALS: process.env.NODE_ENV === 'production' ? false : true,
  USE_NEW_HG_STORIES: process.env.NODE_ENV === 'production' ? false : true,
  USE_NEW_HG_TREES: process.env.NODE_ENV === 'production' ? false : true,
  USE_NEW_HG_SERVICES: process.env.NODE_ENV === 'production' ? false : true,
  USE_NEW_HG_EARNINGS: process.env.NODE_ENV === 'production' ? false : true,
  USE_NEW_HG_ALERTS: process.env.NODE_ENV === 'production' ? false : true,
  USE_NEW_HG_SEARCH: process.env.NODE_ENV === 'production' ? false : true,
  
  // Liquid Glass Design System
  USE_LIQUID_GLASS: process.env.NODE_ENV === 'production' ? false : true
} as const;