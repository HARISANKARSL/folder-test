import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import SPEarningsPage from '../widgets/SPEarningsPage';

// Mock hooks
vi.mock('@/hooks/use-toast', () => ({
  toast: vi.fn()
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('Earnings Interactions', () => {
  it('renders earnings page without errors', () => {
    const { container } = renderWithRouter(<SPEarningsPage />);
    expect(container).toBeTruthy();
  });

  it('displays total earnings correctly', () => {
    const { container } = renderWithRouter(<SPEarningsPage />);
    expect(container.textContent).toContain('₹12,350');
  });

  it('shows earnings breakdown', () => {
    const { container } = renderWithRouter(<SPEarningsPage />);
    expect(container.textContent).toContain('Riverside Stay Package');
    expect(container.textContent).toContain('Complete Puja Samagri Kit');
  });

  it('displays transaction history', () => {
    const { container } = renderWithRouter(<SPEarningsPage />);
    expect(container.textContent).toContain('Rajesh Kumar');
    expect(container.textContent).toContain('Priya Sharma');
  });

  it('shows tab navigation', () => {
    const { container } = renderWithRouter(<SPEarningsPage />);
    expect(container.textContent).toContain('Overview');
    expect(container.textContent).toContain('Breakdown');
    expect(container.textContent).toContain('Transactions');
    expect(container.textContent).toContain('Reports');
  });

  it('displays pending and completed amounts', () => {
    const { container } = renderWithRouter(<SPEarningsPage />);
    expect(container.textContent).toContain('₹2,650'); // Pending amount
    expect(container.textContent).toContain('₹7,000'); // This month
  });
});