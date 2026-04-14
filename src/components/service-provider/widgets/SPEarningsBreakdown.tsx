import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BarChart3, TrendingUp } from 'lucide-react';

interface ServiceBreakdown {
  service: string;
  category: string;
  earnings: number;
  percentage: number;
  bookings: number;
  averagePerBooking: number;
}

interface SPEarningsBreakdownProps {
  breakdownData: ServiceBreakdown[];
  totalEarnings: number;
}

const SPEarningsBreakdown: React.FC<SPEarningsBreakdownProps> = ({
  breakdownData,
  totalEarnings
}) => {
  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString()}`;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'stay': return 'bg-blue-500';
      case 'food': return 'bg-green-500';
      case 'travel': return 'bg-yellow-500';
      case 'samagri': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'stay': return 'Accommodation';
      case 'food': return 'Food Services';
      case 'travel': return 'Transportation';
      case 'samagri': return 'Puja Samagri';
      default: return category;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          Earnings by Service
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {breakdownData.map((item, index) => (
            <div key={index} className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">{item.service}</h4>
                    <Badge variant="outline" className="text-xs">
                      {getCategoryBadge(item.category)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{item.bookings} bookings</span>
                    <span>•</span>
                    <span>{formatCurrency(item.averagePerBooking)} avg</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{formatCurrency(item.earnings)}</div>
                  <div className="text-sm text-muted-foreground">{item.percentage}%</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Progress value={item.percentage} className="h-2" />
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${getCategoryColor(item.category)}`} />
                  <span className="text-xs text-muted-foreground">
                    {item.percentage}% of total earnings
                  </span>
                </div>
              </div>
            </div>
          ))}

          {breakdownData.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No earnings data</p>
              <p className="text-sm">Start accepting bookings to see your earnings breakdown.</p>
            </div>
          )}
        </div>

        {breakdownData.length > 0 && (
          <div className="mt-6 pt-6 border-t">
            <div className="flex items-center justify-between">
              <span className="font-medium">Total Earnings</span>
              <span className="text-xl font-bold">{formatCurrency(totalEarnings)}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SPEarningsBreakdown;