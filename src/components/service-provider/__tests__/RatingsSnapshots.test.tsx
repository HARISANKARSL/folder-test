import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import SPRatingsPage from '../widgets/SPRatingsPage';
import SPRatingsOverview from '../widgets/SPRatingsOverview';
import SPRecentReviews from '../widgets/SPRecentReviews';
import SPReviewActions from '../widgets/SPReviewActions';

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

const mockRatingDistribution = [
  { stars: 5, count: 18, percentage: 72 },
  { stars: 4, count: 5, percentage: 20 },
  { stars: 3, count: 2, percentage: 8 },
  { stars: 2, count: 0, percentage: 0 },
  { stars: 1, count: 0, percentage: 0 }
];

const mockReviews = [
  {
    id: 1,
    yajmanName: "Test Customer",
    service: "Test Service",
    rating: 5,
    review: "Excellent service!",
    date: "2024-01-20",
    helpful: 8,
    response: "Thank you!"
  }
];

describe('Ratings Component Snapshots', () => {
  it('renders SPRatingsPage correctly', () => {
    const { container } = renderWithRouter(<SPRatingsPage />);
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPRatingsOverview correctly', () => {
    const { container } = renderWithRouter(
      <SPRatingsOverview
        averageRating={4.8}
        totalReviews={25}
        ratingDistribution={mockRatingDistribution}
        recentTrend="+0.2"
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPRecentReviews correctly', () => {
    const { container } = renderWithRouter(
      <SPRecentReviews
        reviews={mockReviews}
        onRespond={() => {}}
        onReport={() => {}}
        onMarkHelpful={() => {}}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPRecentReviews empty state', () => {
    const { container } = renderWithRouter(
      <SPRecentReviews
        reviews={[]}
        onRespond={() => {}}
        onReport={() => {}}
        onMarkHelpful={() => {}}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });

  it('renders SPReviewActions correctly', () => {
    const { container } = renderWithRouter(
      <SPReviewActions
        onRequestReview={() => {}}
        onExportReviews={() => {}}
        onRespondToReview={() => {}}
        onReportReview={() => {}}
      />
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});