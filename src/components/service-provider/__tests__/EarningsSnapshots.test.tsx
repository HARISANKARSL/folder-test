import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import SPEarningsPage from '../widgets/SPEarningsPage';
import SPEarningsSummary from '../widgets/SPEarningsSummary';
import SPEarningsBreakdown from '../widgets/SPEarningsBreakdown';
import SPEarningsTransactions from '../widgets/SPEarningsTransactions';
import SPEarningsExports from '../widgets/SPEarningsExports';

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

const mockSummary = {
  totalEarnings: 12350,
  thisMonth: 7000,
  lastMonth: 6250,
  pendingAmount: 2650,
  completedPayouts: 8,
  nextPayoutDate: "2024-02-05",
  growthPercentage: 12
};

const mockBreakdown = [
  {
    service: "Test Service",
    category: "stay" as const,
    earnings: 7500,
    percentage: 61,
    bookings: 3,
    averagePerBooking: 2500
  }
];

const mockTransactions = [
  {
    id: 1,
    date: "2024-01-20",
    service: "Test Service",
    yajman: "Test Customer",
    amount: 2500,
    status: "completed" as const,
    payoutDate: "2024-01-27"
  }
];

describe('Earnings Component Snapshots', () => {
  it('renders SPEarningsPage correctly', () => {
    const { container } = renderWithRouter(<SPEarningsPage />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPEarningsSummary correctly', () => {
    const { container } = renderWithRouter(
      <SPEarningsSummary summary={mockSummary} />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPEarningsBreakdown correctly', () => {
    const { container } = renderWithRouter(
      <SPEarningsBreakdown 
        breakdownData={mockBreakdown}
        totalEarnings={12350}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPEarningsBreakdown empty state', () => {
    const { container } = renderWithRouter(
      <SPEarningsBreakdown 
        breakdownData={[]}
        totalEarnings={0}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPEarningsTransactions correctly', () => {
    const { container } = renderWithRouter(
      <SPEarningsTransactions 
        transactions={mockTransactions}
        onExport={() => {}}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPEarningsExports correctly', () => {
    const { container } = renderWithRouter(
      <SPEarningsExports onExport={() => {}} />
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});