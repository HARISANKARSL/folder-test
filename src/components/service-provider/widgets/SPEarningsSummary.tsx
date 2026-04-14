import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, DollarSign, Calendar, CreditCard, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface EarningSummary {
  totalEarnings: number;
  thisMonth: number;
  lastMonth: number;
  pendingAmount: number;
  completedPayouts: number;
  nextPayoutDate: string;
  growthPercentage: number;
}

interface SPEarningsSummaryProps {
  summary: EarningSummary;
}

const SPEarningsSummary: React.FC<SPEarningsSummaryProps> = ({ summary }) => {
  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short'
    });
  };

  const isPositiveGrowth = summary.growthPercentage >= 0;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Total Earnings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.totalEarnings)}</div>
          <p className="text-xs text-muted-foreground">
            All-time revenue
          </p>
        </CardContent>
      </Card>

      {/* This Month */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">This Month</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.thisMonth)}</div>
          <div className="flex items-center gap-1 text-xs">
            {isPositiveGrowth ? (
              <ArrowUpRight className="h-3 w-3 text-green-600" />
            ) : (
              <ArrowDownRight className="h-3 w-3 text-red-600" />
            )}
            <span className={isPositiveGrowth ? 'text-green-600' : 'text-red-600'}>
              {Math.abs(summary.growthPercentage)}%
            </span>
            <span className="text-muted-foreground">vs last month</span>
          </div>
        </CardContent>
      </Card>

      {/* Pending Amount */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Payout</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(summary.pendingAmount)}</div>
          <p className="text-xs text-muted-foreground">
            Next payout: {formatDate(summary.nextPayoutDate)}
          </p>
        </CardContent>
      </Card>

      {/* Completed Payouts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed Payouts</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{summary.completedPayouts}</div>
          <p className="text-xs text-muted-foreground">
            Successful transactions
          </p>
        </CardContent>
      </Card>

      {/* Monthly Comparison */}
      <Card className="col-span-full md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Monthly Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">This Month</span>
                <Badge variant="default">Current</Badge>
              </div>
              <div className="text-2xl font-bold">{formatCurrency(summary.thisMonth)}</div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Last Month</span>
                <Badge variant="outline">Previous</Badge>
              </div>
              <div className="text-2xl font-bold text-muted-foreground">
                {formatCurrency(summary.lastMonth)}
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              {isPositiveGrowth ? (
                <ArrowUpRight className="h-4 w-4 text-green-600" />
              ) : (
                <ArrowDownRight className="h-4 w-4 text-red-600" />
              )}
              <span className={`font-medium ${isPositiveGrowth ? 'text-green-600' : 'text-red-600'}`}>
                {isPositiveGrowth ? '+' : ''}{summary.growthPercentage}% growth
              </span>
              <span className="text-sm text-muted-foreground">
                compared to last month
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payout Schedule */}
      <Card className="col-span-full md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Payout Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div>
                <p className="font-medium">Next Payout</p>
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(summary.pendingAmount)} on {formatDate(summary.nextPayoutDate)}
                </p>
              </div>
              <Badge variant="outline">Scheduled</Badge>
            </div>
            
            <div className="text-xs text-muted-foreground">
              Payouts are processed every 7 days for completed services. 
              Minimum payout amount is ₹500.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SPEarningsSummary;