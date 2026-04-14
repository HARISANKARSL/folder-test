import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import Earnings from '../Earnings';

// Mock feature flags
vi.mock('@/config/featureFlags', () => ({
  FEATURE_FLAGS: { USE_NEW_SP_EARNINGS: false }
}));

// Mock components
vi.mock('../MIUIServiceProviderEarnings', () => ({
  default: () => <div data-testid="legacy-earnings">Legacy MIUI Earnings</div>
}));

vi.mock('../widgets/SPEarningsPage', () => ({
  default: () => <div data-testid="new-earnings">New Earnings Page</div>
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('Earnings Feature Flag Routing', () => {
  it('renders legacy MIUI component when feature flag is false', () => {
    const { container } = renderWithRouter(<Earnings />);
    expect(container.querySelector('[data-testid="legacy-earnings"]')).toBeTruthy();
  });
});