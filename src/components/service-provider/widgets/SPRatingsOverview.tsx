import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Star, TrendingUp, Users, MessageCircle } from 'lucide-react';

interface RatingDistribution {
  stars: number;
  count: number;
  percentage: number;
}

interface SPRatingsOverviewProps {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: RatingDistribution[];
  recentTrend: string;
}

const SPRatingsOverview: React.FC<SPRatingsOverviewProps> = ({
  averageRating,
  totalReviews,
  ratingDistribution,
  recentTrend
}) => {
  const renderStars = (rating: number, size: 'sm' | 'lg' = 'sm') => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const starSize = size === 'lg' ? 'h-6 w-6' : 'h-4 w-4';

    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`${starSize} ${
            i < fullStars
              ? 'fill-amber-400 text-amber-400'
              : i === fullStars && hasHalfStar
              ? 'fill-amber-200 text-amber-400'
              : 'text-muted-foreground'
          }`}
        />
      );
    }
    return stars;
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {/* Overall Rating */}
      <Card className="col-span-full md:col-span-1">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Overall Rating</CardTitle>
          <Star className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{averageRating.toFixed(1)}</div>
          <div className="flex items-center gap-1 mt-2">
            {renderStars(averageRating, 'lg')}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Based on {totalReviews} reviews
          </p>
        </CardContent>
      </Card>

      {/* Total Reviews */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
          <MessageCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalReviews}</div>
          <p className="text-xs text-muted-foreground">
            Customer feedback received
          </p>
        </CardContent>
      </Card>

      {/* Response Rate */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">85%</div>
          <p className="text-xs text-muted-foreground">
            Reviews with responses
          </p>
        </CardContent>
      </Card>

      {/* Trend */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Recent Trend</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{recentTrend}</div>
          <p className="text-xs text-muted-foreground">
            Last 30 days
          </p>
        </CardContent>
      </Card>

      {/* Rating Distribution */}
      <Card className="col-span-full">
        <CardHeader>
          <CardTitle>Rating Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {ratingDistribution.map((rating) => (
              <div key={rating.stars} className="flex items-center gap-4">
                <div className="flex items-center gap-1 w-20">
                  <span className="text-sm font-medium">{rating.stars}</span>
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                </div>
                <div className="flex-1">
                  <Progress value={rating.percentage} className="h-2" />
                </div>
                <div className="flex items-center gap-2 w-24">
                  <span className="text-sm text-muted-foreground">
                    {rating.count}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({rating.percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SPRatingsOverview;