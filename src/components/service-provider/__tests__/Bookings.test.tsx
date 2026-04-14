import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import Bookings from '../Bookings';

// Mock feature flags
vi.mock('@/config/featureFlags', () => ({
  FEATURE_FLAGS: { USE_NEW_SP_BOOKINGS: false }
}));

// Mock components
vi.mock('../MIUIBookings', () => ({
  default: () => <div data-testid="legacy-bookings">Legacy MIUI Bookings</div>
}));

vi.mock('../widgets/SPBookingsPage', () => ({
  default: () => <div data-testid="new-bookings">New Bookings Page</div>
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('Bookings Feature Flag Routing', () => {
  it('renders legacy MIUI component when feature flag is false', () => {
    const { container } = renderWithRouter(<Bookings />);
    expect(container.querySelector('[data-testid="legacy-bookings"]')).toBeTruthy();
  });
});