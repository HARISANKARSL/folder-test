import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import Ratings from '../Ratings';

// Mock feature flags
vi.mock('@/config/featureFlags', () => ({
  FEATURE_FLAGS: { USE_NEW_SP_RATINGS: false }
}));

// Mock components
vi.mock('../MIUIRatings', () => ({
  default: () => <div data-testid="legacy-ratings">Legacy MIUI Ratings</div>
}));

vi.mock('../widgets/SPRatingsPage', () => ({
  default: () => <div data-testid="new-ratings">New Ratings Page</div>
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('Ratings Feature Flag Routing', () => {
  it('renders legacy MIUI component when feature flag is false', () => {
    const { container } = renderWithRouter(<Ratings />);
    expect(container.querySelector('[data-testid="legacy-ratings"]')).toBeTruthy();
  });
});