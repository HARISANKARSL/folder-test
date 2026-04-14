/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi } from 'vitest';

// Mock the components before importing
vi.mock('@/components/service-provider/widgets/SPMyServicesPage', () => ({
  default: () => 'NEW_SERVICES_PAGE'
}));

vi.mock('@/components/service-provider/MIUIMyServices', () => ({
  default: () => 'LEGACY_SERVICES_PAGE'
}));

describe('Service Provider My Services Feature Flag', () => {
  it('should route to legacy MIUI services when USE_NEW_SP_SERVICES is false', async () => {
    // Mock the feature flag to false
    vi.doMock('@/config/featureFlags', () => ({
      FEATURE_FLAGS: {
        USE_NEW_SP_SERVICES: false
      }
    }));

    // Dynamically import MyServices after mocking
    const { default: MyServices } = await import('@/components/service-provider/MyServices');
    
    // Create a test instance
    const result = MyServices();
    
    // Should render legacy services page
    expect(result).toBe('LEGACY_SERVICES_PAGE');
  });

  it('should route to new widget-based services when USE_NEW_SP_SERVICES is true', async () => {
    // Mock the feature flag to true
    vi.doMock('@/config/featureFlags', () => ({
      FEATURE_FLAGS: {
        USE_NEW_SP_SERVICES: true
      }
    }));

    // Dynamically import MyServices after mocking
    const { default: MyServices } = await import('@/components/service-provider/MyServices');
    
    // Create a test instance  
    const result = MyServices();
    
    // Should render new services page
    expect(result).toBe('NEW_SERVICES_PAGE');
  });
});