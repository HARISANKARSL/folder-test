import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Star, ThumbsUp, MessageCircle, MoreVertical, Flag } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { SPRating } from '@/types/service';

interface SPRecentReviewsProps {
  reviews: SPRating[];
  onRespond: (review: SPRating) => void;
  onReport: (review: SPRating) => void;
  onMarkHelpful: (reviewId: number) => void;
}

const SPRecentReviews: React.FC<SPRecentReviewsProps> = ({
  reviews,
  onRespond,
  onReport,
  onMarkHelpful
}) => {
  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < rating
              ? 'fill-amber-400 text-amber-400'
              : 'text-muted-foreground'
          }`}
        />
      );
    }
    return stars;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (reviews.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No reviews yet</p>
            <p className="text-sm">Customer reviews will appear here once you receive them.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <Card key={review.id}>
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>
                    {review.yajmanName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-semibold">{review.yajmanName}</h4>
                  <p className="text-sm text-muted-foreground">{review.service}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center gap-1">
                      {renderStars(review.rating)}
                    </div>
                    <span className={`text-sm font-medium ${getRatingColor(review.rating)}`}>
                      {review.rating}.0
                    </span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(review.date)}
                    </span>
                  </div>
                </div>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onRespond(review)}>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Respond
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onReport(review)}>
                    <Flag className="h-4 w-4 mr-2" />
                    Report
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {/* Review Text */}
              <div>
                <p className="text-sm leading-relaxed">{review.review}</p>
              </div>

              {/* Response Section */}
              {review.response && (
                <div className="bg-muted p-4 rounded-lg border-l-4 border-primary">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      Your Response
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{review.response}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => onMarkHelpful(review.id)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ThumbsUp className="h-3 w-3" />
                    <span>Helpful ({review.helpful})</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  {!review.response && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onRespond(review)}
                      className="text-xs"
                    >
                      <MessageCircle className="h-3 w-3 mr-1" />
                      Respond
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default SPRecentReviews;