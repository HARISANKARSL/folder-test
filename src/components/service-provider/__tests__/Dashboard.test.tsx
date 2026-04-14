/**
 * Service Provider Dashboard Feature Flag Test
 * 
 * Tests that USE_NEW_SP flag properly routes between legacy and new dashboard
 */
import { describe, it, expect, vi } from 'vitest';

// Mock the components before importing Dashboard
vi.mock('@/components/dashboard/ServiceProviderCustomizableDashboard', () => ({
  default: () => 'NEW_DASHBOARD'
}));

vi.mock('@/components/service-provider/MIUIServiceProviderDashboard', () => ({
  default: () => 'LEGACY_DASHBOARD'  
}));

// Mock LayoutProvider
vi.mock('@/portals/LayoutProvider', () => ({
  LayoutProvider: ({ children }: { children: React.ReactNode }) => children,
  useDashboardLayout: () => ({ layout: { widgets: [] }, mode: 'view', reorderWidgets: vi.fn() })
}));

describe('Service Provider Dashboard Feature Flag', () => {
  it('should route to legacy MIUI dashboard when USE_NEW_SP is false', async () => {
    // Mock the feature flag to false
    vi.doMock('@/config/featureFlags', () => ({
      USE_NEW_SP: false
    }));

    // Dynamically import Dashboard after mocking
    const { default: Dashboard } = await import('@/components/service-provider/Dashboard');
    
    // Create a test instance
    const result = Dashboard();
    
    // Should render legacy dashboard
    expect(result).toBe('LEGACY_DASHBOARD');
  });

  it('should route to new customizable dashboard when USE_NEW_SP is true', async () => {
    // Mock the feature flag to true
    vi.doMock('@/config/featureFlags', () => ({
      USE_NEW_SP: true
    }));

    // Dynamically import Dashboard after mocking
    const { default: Dashboard } = await import('@/components/service-provider/Dashboard');
    
    // Create a test instance  
    const result = Dashboard();
    
    // Should render new dashboard
    expect(result).toBe('NEW_DASHBOARD');
  });
});