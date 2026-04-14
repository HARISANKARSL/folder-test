import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import SPBookingsPage from '../widgets/SPBookingsPage';
import SPBookingTabs from '../widgets/SPBookingTabs';
import SPBookingFilters from '../widgets/SPBookingFilters';
import SPBookingList from '../widgets/SPBookingList';

// Mock hooks and external dependencies
vi.mock('@/hooks/use-toast', () => ({
  toast: vi.fn()
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

const mockBookings = [
  {
    id: 1,
    yajmanName: "Test Customer",
    panditName: "Test Pandit",
    service: "Test Service",
    ritualDate: new Date().toISOString(),
    bookingDate: "2024-01-15",
    status: "upcoming" as const,
    location: "Test Location",
    amount: 1000,
    phone: "+91 98765 43210",
    ritualType: "Test Ritual"
  }
];

describe('Bookings Component Snapshots', () => {
  it('renders SPBookingsPage correctly', () => {
    const { container } = renderWithRouter(<SPBookingsPage />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPBookingTabs correctly', () => {
    const { container } = renderWithRouter(
      <SPBookingTabs
        bookings={mockBookings}
        activeTab="today"
        onTabChange={() => {}}
      >
        <div>Tab Content</div>
      </SPBookingTabs>
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPBookingFilters correctly', () => {
    const { container } = renderWithRouter(
      <SPBookingFilters
        searchTerm=""
        onSearchChange={() => {}}
        statusFilter="all"
        onStatusFilterChange={() => {}}
        serviceFilter="all"
        onServiceFilterChange={() => {}}
        onClearFilters={() => {}}
        hasActiveFilters={false}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPBookingList with bookings', () => {
    const { container } = renderWithRouter(
      <SPBookingList
        bookings={mockBookings}
        onContactCustomer={() => {}}
        onUpdateStatus={() => {}}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPBookingList empty state', () => {
    const { container } = renderWithRouter(
      <SPBookingList
        bookings={[]}
        onContactCustomer={() => {}}
        onUpdateStatus={() => {}}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});