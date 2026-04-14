/**
 * @deprecated This component will be replaced by modular ratings widgets.
 * Future replacement: SPRatingsOverview + SPRecentReviews widgets
 * Keep until USE_NEW_SP_RATINGS feature flag is enabled.
 */
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, MessageSquare, ThumbsUp, Flag } from 'lucide-react';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUICardActions, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import ResponsiveGrid from '@/components/ui/ResponsiveGrid';

const MIUIRatings = () => {
  const reviews = [
    {
      id: 1,
      yajmanName: "Rajesh Sharma",
      service: "Riverside Stay Package",
      rating: 5,
      review: "Excellent service! The accommodation was perfect and the spiritual ambiance was wonderful.",
      date: "2024-02-10",
      helpful: 12,
      response: null
    },
    {
      id: 2,
      yajmanName: "Priya Gupta",
      service: "Puja Samagri Kit",
      rating: 4,
      review: "Good quality items. Everything was authentic and well-packaged.",
      date: "2024-02-08",
      helpful: 8,
      response: "Thank you for your kind words! We're glad you liked our samagri collection."
    },
    {
      id: 3,
      yajmanName: "Amit Verma",
      service: "Transportation Service",
      rating: 5,
      review: "Very punctual and professional driver. Made our ghat visits very convenient.",
      date: "2024-02-05",
      helpful: 15,
      response: null
    }
  ];

  const overallStats = {
    averageRating: 4.8,
    totalReviews: 42,
    breakdown: {
      5: 32,
      4: 8,
      3: 2,
      2: 0,
      1: 0
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`h-4 w-4 ${
          index < rating ? 'fill-warning text-warning' : 'text-muted-foreground'
        }`}
      />
    ));
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer>
            <Star className="h-6 w-6" />
          </MIUIIconContainer>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold">Ratings & Reviews</h2>
            <p className="text-sm text-muted-foreground">Customer feedback for your services</p>
          </div>
        </MIUICardHeader>
      </MIUICard>

      {/* Overview Stats */}
      <ResponsiveGrid cols={{ default: 1, lg: 2 }} gap="md">
        <MIUICard variant="filled">
          <MIUICardHeader>
            <MIUIIconContainer variant="warning">
              <Star className="h-5 w-5" />
            </MIUIIconContainer>
            <div>
              <h3 className="text-lg font-semibold">Overall Rating</h3>
            </div>
          </MIUICardHeader>
          <MIUICardContent>
            <div className="flex items-center gap-4 mb-4">
              <div className="text-4xl font-bold">{overallStats.averageRating}</div>
              <div>
                <div className="flex items-center gap-1 mb-1">
                  {renderStars(Math.round(overallStats.averageRating))}
                </div>
                <p className="text-sm text-muted-foreground">
                  Based on {overallStats.totalReviews} reviews
                </p>
              </div>
            </div>
            
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((stars) => (
                <div key={stars} className="flex items-center gap-3">
                  <span className="text-sm w-8">{stars} ★</span>
                  <div className="flex-1 bg-secondary/30 rounded-full h-2">
                    <div
                      className="bg-white h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${(overallStats.breakdown[stars as keyof typeof overallStats.breakdown] / overallStats.totalReviews) * 100}%`
                      }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-8">
                    {overallStats.breakdown[stars as keyof typeof overallStats.breakdown]}
                  </span>
                </div>
              ))}
            </div>
          </MIUICardContent>
        </MIUICard>

        <MIUICard variant="filled">
          <MIUICardHeader>
            <MIUIIconContainer variant="primary">
              <MessageSquare className="h-5 w-5" />
            </MIUIIconContainer>
            <div>
              <h3 className="text-lg font-semibold">Response Rate</h3>
            </div>
          </MIUICardHeader>
          <MIUICardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Responses</span>
              <span className="font-semibold">33%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Avg Response Time</span>
              <span className="font-semibold">2.5 hours</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Helpful Votes</span>
              <span className="font-semibold">156</span>
            </div>
            <Button className="w-full" size="sm">
              Improve Response Rate
            </Button>
          </MIUICardContent>
        </MIUICard>
      </ResponsiveGrid>

      {/* Recent Reviews */}
      <ResponsiveGrid cols={{ default: 1 }} gap="md">
        {reviews.map((review) => (
          <MIUICard key={review.id} variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="warning">
                <Star className="h-5 w-5" />
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-base truncate">{review.yajmanName}</h3>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="flex items-center gap-1">
                      {renderStars(review.rating)}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(review.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">{review.service}</Badge>
              </div>
            </MIUICardHeader>

            <MIUICardContent>
              <p className="text-sm mb-4">{review.review}</p>
              
              {review.response && (
                <MIUICard variant="outlined" className="p-3 border-primary/30 bg-primary/5">
                  <div className="flex items-start gap-2">
                    <MessageSquare className="h-4 w-4 text-primary-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-primary-foreground mb-1">Your Response:</p>
                      <p className="text-sm text-primary-foreground/90">{review.response}</p>
                    </div>
                  </div>
                </MIUICard>
              )}
            </MIUICardContent>

            <MIUICardActions>
              <Button size="sm" variant="outline" className="flex-1">
                <ThumbsUp className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Helpful ({review.helpful})</span>
                <span className="sm:hidden">{review.helpful}</span>
              </Button>
              {!review.response && (
                <Button size="sm" className="flex-1">
                  <MessageSquare className="h-4 w-4 mr-1" />
                  <span className="hidden sm:inline">Respond</span>
                </Button>
              )}
              <Button size="sm" variant="outline" className="flex-1">
                <Flag className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Report</span>
              </Button>
            </MIUICardActions>
          </MIUICard>
        ))}
      </ResponsiveGrid>
    </div>
  );
};

export default MIUIRatings;