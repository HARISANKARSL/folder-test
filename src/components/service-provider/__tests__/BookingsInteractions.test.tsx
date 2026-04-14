import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import SPBookingsPage from '../widgets/SPBookingsPage';

// Mock hooks
vi.mock('@/hooks/use-toast', () => ({
  toast: vi.fn()
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('Bookings Interactions', () => {
  it('renders SPBookingsPage without errors', () => {
    const { container } = renderWithRouter(<SPBookingsPage />);
    expect(container).toBeTruthy();
  });
});