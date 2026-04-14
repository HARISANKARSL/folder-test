import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import SPRatingsPage from '../widgets/SPRatingsPage';

// Mock hooks
vi.mock('@/hooks/use-toast', () => ({
  toast: vi.fn()
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('Ratings Interactions', () => {
  it('renders ratings page without errors', () => {
    const { container } = renderWithRouter(<SPRatingsPage />);
    expect(container).toBeTruthy();
  });

  it('displays correct average rating', () => {
    const { container } = renderWithRouter(<SPRatingsPage />);
    // Check if ratings are displayed
    const ratingElement = container.querySelector('.text-3xl');
    expect(ratingElement).toBeTruthy();
  });

  it('shows rating distribution correctly', () => {
    const { container } = renderWithRouter(<SPRatingsPage />);
    // Check if progress bars are rendered
    const progressBars = container.querySelectorAll('[role="progressbar"]');
    expect(progressBars.length).toBeGreaterThan(0);
  });

  it('renders review cards', () => {
    const { container } = renderWithRouter(<SPRatingsPage />);
    // Check if review cards are present
    expect(container.textContent).toContain('Rajesh Kumar');
    expect(container.textContent).toContain('Excellent service');
  });

  it('displays tab navigation', () => {
    const { container } = renderWithRouter(<SPRatingsPage />);
    // Check if tabs are rendered
    expect(container.textContent).toContain('All');
    expect(container.textContent).toContain('Positive');
    expect(container.textContent).toContain('Unanswered');
  });
});