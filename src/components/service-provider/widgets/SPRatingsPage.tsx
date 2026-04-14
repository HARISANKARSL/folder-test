import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Star, TrendingUp, MessageCircle, Filter } from 'lucide-react';
import SPRatingsOverview from './SPRatingsOverview';
import SPRecentReviews from './SPRecentReviews';
import SPReviewActions from './SPReviewActions';
import { SPRating } from '@/types/service';

// Mock data - matches legacy MIUI numbers
const mockRatings: SPRating[] = [
  {
    id: 1,
    yajmanName: "Rajesh Kumar",
    service: "Riverside Stay Package",
    rating: 5,
    review: "Excellent service! The accommodation was perfect and the location was ideal for the morning Ganga Aarti. The staff was very helpful and made our stay memorable. Highly recommended for families visiting Varanasi.",
    date: "2024-01-20",
    helpful: 8,
    response: "Thank you so much for your kind words, Rajesh ji! We're delighted that you and your family had a wonderful stay with us. It was our pleasure to serve you."
  },
  {
    id: 2,
    yajmanName: "Priya Sharma",
    service: "Complete Puja Samagri Kit",
    rating: 5,
    review: "Amazing quality puja items! Everything was fresh and authentic. The kit had all the necessary items for our Satyanarayan Puja. The delivery was prompt and packaging was excellent.",
    date: "2024-01-18",
    helpful: 12,
    response: null
  },
  {
    id: 3,
    yajmanName: "Amit Verma",
    service: "Traditional Prasad Meals",
    rating: 4,
    review: "Good food and authentic taste. The prasad was prepared with devotion and tasted divine. Slight delay in delivery but overall satisfied with the service.",
    date: "2024-01-15",
    helpful: 5,
    response: "Thank you for your feedback, Amit ji. We apologize for the delay and have improved our delivery process. We're glad you enjoyed the prasad."
  },
  {
    id: 4,
    yajmanName: "Sunita Devi",
    service: "Riverside Stay Package",
    rating: 5,
    review: "Outstanding service and hospitality! The rooms were clean, comfortable, and had a beautiful view of the Ganga. The staff went above and beyond to make our pilgrimage comfortable.",
    date: "2024-01-12",
    helpful: 15,
    response: null
  },
  {
    id: 5,
    yajmanName: "Manoj Tiwari",
    service: "Complete Puja Samagri Kit",
    rating: 4,
    review: "Very good quality items. All the essential puja materials were included. The incense sticks were particularly fragrant. Would order again for future ceremonies.",
    date: "2024-01-10",
    helpful: 7,
    response: "Thank you Manoj ji! We're happy that our puja samagri met your expectations. We look forward to serving you again."
  },
  {
    id: 6,
    yajmanName: "Kavita Singh",
    service: "Traditional Prasad Meals",
    rating: 3,
    review: "Food was okay, but expected better quality given the price. The taste was average and portion size could be improved.",
    date: "2024-01-08",
    helpful: 2,
    response: null
  }
];

const ratingDistribution = [
  { stars: 5, count: 18, percentage: 72 },
  { stars: 4, count: 5, percentage: 20 },
  { stars: 3, count: 2, percentage: 8 },
  { stars: 2, count: 0, percentage: 0 },
  { stars: 1, count: 0, percentage: 0 }
];

const SPRatingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedReview, setSelectedReview] = useState<SPRating | null>(null);
  const [reviews, setReviews] = useState<SPRating[]>(mockRatings);

  // Calculate stats
  const totalReviews = reviews.length;
  const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
  const recentTrend = "+0.2";

  const handleRespondToReview = (review: SPRating) => {
    setSelectedReview(review);
  };

  const handleReportReview = (review: SPRating) => {
    console.log('Report review:', review.id);
  };

  const handleMarkHelpful = (reviewId: number) => {
    setReviews(prev => prev.map(review => 
      review.id === reviewId 
        ? { ...review, helpful: review.helpful + 1 }
        : review
    ));
  };

  const handleRequestReview = (customerEmail: string, message: string) => {
    console.log('Request review:', { customerEmail, message });
  };

  const handleExportReviews = (format: string, dateRange: string) => {
    console.log('Export reviews:', { format, dateRange });
  };

  const handleRespondToReviewSubmit = (reviewId: number, response: string) => {
    setReviews(prev => prev.map(review => 
      review.id === reviewId 
        ? { ...review, response }
        : review
    ));
    setSelectedReview(null);
  };

  const handleReportReviewSubmit = (reviewId: number, reason: string) => {
    console.log('Report review submitted:', { reviewId, reason });
    setSelectedReview(null);
  };

  // Filter reviews by rating for different tabs
  const getFilteredReviews = (tab: string) => {
    switch (tab) {
      case 'positive':
        return reviews.filter(r => r.rating >= 4);
      case 'neutral':
        return reviews.filter(r => r.rating === 3);
      case 'negative':
        return reviews.filter(r => r.rating <= 2);
      case 'unanswered':
        return reviews.filter(r => !r.response);
      default:
        return reviews;
    }
  };

  const filteredReviews = getFilteredReviews(activeTab);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Ratings & Reviews</h1>
          <p className="text-muted-foreground mt-1">
            Manage customer feedback and maintain your service reputation
          </p>
        </div>
      </div>

      {/* Overview Section */}
      <SPRatingsOverview
        averageRating={averageRating}
        totalReviews={totalReviews}
        ratingDistribution={ratingDistribution}
        recentTrend={recentTrend}
      />

      {/* Review Management Actions */}
      <SPReviewActions
        onRequestReview={handleRequestReview}
        onExportReviews={handleExportReviews}
        selectedReview={selectedReview}
        onRespondToReview={handleRespondToReviewSubmit}
        onReportReview={handleReportReviewSubmit}
      />

      {/* Reviews Section */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            <span className="hidden sm:inline">All</span>
            <span className="sm:hidden">All</span>
          </TabsTrigger>
          <TabsTrigger value="positive" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">Positive</span>
            <span className="sm:hidden">4-5★</span>
          </TabsTrigger>
          <TabsTrigger value="neutral" className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Neutral</span>
            <span className="sm:hidden">3★</span>
          </TabsTrigger>
          <TabsTrigger value="negative" className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Negative</span>
            <span className="sm:hidden">1-2★</span>
          </TabsTrigger>
          <TabsTrigger value="unanswered" className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Unanswered</span>
            <span className="sm:hidden">No Reply</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <SPRecentReviews
            reviews={filteredReviews}
            onRespond={handleRespondToReview}
            onReport={handleReportReview}
            onMarkHelpful={handleMarkHelpful}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SPRatingsPage;