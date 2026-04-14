/**
 * @deprecated This component will be replaced by modular earnings widgets.
 * Future replacement: SPEarningsSummary + SPEarningsBreakdown + SPEarningsTransactions + SPEarningsExports
 * Keep until USE_NEW_SP_EARNINGS feature flag is enabled.
 */
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  IndianRupee, 
  TrendingUp, 
  Download, 
  Calendar, 
  CreditCard,
  Clock,
  Target,
  Gift,
  BarChart3
} from 'lucide-react';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUICardActions, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import ResponsiveGrid from '@/components/ui/ResponsiveGrid';

const MIUIServiceProviderEarnings = () => {
  const [timeRange, setTimeRange] = useState('this-month');

  const earningsData = {
    totalEarnings: 28450,
    pendingPayouts: 3250,
    completedBookings: 15,
    averagePerBooking: 1897,
    monthlyGrowth: 12,
    bestPerformingService: "Riverside Stay Package"
  };

  const transactions = [
    {
      id: 1,
      date: "2024-02-10",
      service: "Riverside Stay Package",
      yajman: "Rajesh Sharma",
      amount: 2500,
      status: "completed",
      payoutDate: "2024-02-12"
    },
    {
      id: 2,
      date: "2024-02-08",
      service: "Puja Samagri Kit",
      yajman: "Priya Gupta",
      amount: 850,
      status: "completed",
      payoutDate: "2024-02-10"
    },
    {
      id: 3,
      date: "2024-02-15",
      service: "Transportation Service",
      yajman: "Amit Verma",
      amount: 300,
      status: "pending",
      payoutDate: "2024-02-17"
    },
    {
      id: 4,
      date: "2024-02-05",
      service: "Traditional Prasad Meals",
      yajman: "Sunita Joshi",
      amount: 150,
      status: "completed",
      payoutDate: "2024-02-07"
    },
    {
      id: 5,
      date: "2024-02-12",
      service: "Riverside Stay Package",
      yajman: "Vikash Kumar",
      amount: 2500,
      status: "completed",
      payoutDate: "2024-02-14"
    }
  ];

  const serviceBreakdown = [
    { name: "Riverside Stay Package", earnings: 12500, bookings: 5, percentage: 44 },
    { name: "Puja Samagri Kit", earnings: 8500, bookings: 10, percentage: 30 },
    { name: "Traditional Prasad Meals", earnings: 4500, bookings: 30, percentage: 16 },
    { name: "Transportation Service", earnings: 2950, bookings: 12, percentage: 10 }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-success/10 text-success-foreground border-success/30';
      case 'pending':
        return 'bg-warning/10 text-warning-foreground border-warning/30';
      case 'processing':
        return 'bg-primary/10 text-primary-foreground border-primary/30';
      default:
        return 'bg-secondary/30 text-foreground border-border';
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer>
            <IndianRupee className="h-6 w-6" />
          </MIUIIconContainer>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold">Earnings & Payouts</h2>
            <p className="text-sm text-muted-foreground">Track your service earnings and payments</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32 sm:w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="this-week">This Week</SelectItem>
                <SelectItem value="this-month">This Month</SelectItem>
                <SelectItem value="last-month">Last Month</SelectItem>
                <SelectItem value="this-quarter">This Quarter</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Export Report</span>
              <span className="sm:hidden">Export</span>
            </Button>
          </div>
        </MIUICardHeader>
      </MIUICard>

      {/* Overview Cards */}
      <ResponsiveGrid cols={{ default: 1, sm: 2, lg: 4 }} gap="md">
        <MIUICard variant="filled" interactive>
          <MIUICardContent>
            <div className="flex items-center gap-4">
              <MIUIIconContainer variant="primary">
                <IndianRupee className="h-6 w-6" />
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-muted-foreground">Total Earnings</p>
                <p className="text-2xl font-bold">₹{earningsData.totalEarnings.toLocaleString()}</p>
                <p className="text-xs text-success-foreground flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  +{earningsData.monthlyGrowth}% from last month
                </p>
              </div>
            </div>
          </MIUICardContent>
        </MIUICard>

        <MIUICard variant="filled" interactive>
          <MIUICardContent>
            <div className="flex items-center gap-4">
              <MIUIIconContainer variant="warning">
                <Clock className="h-6 w-6" />
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-muted-foreground">Pending Payouts</p>
                <p className="text-2xl font-bold">₹{earningsData.pendingPayouts.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">
                  Expected in 2-3 business days
                </p>
              </div>
            </div>
          </MIUICardContent>
        </MIUICard>

        <MIUICard variant="filled" interactive>
          <MIUICardContent>
            <div className="flex items-center gap-4">
              <MIUIIconContainer variant="success">
                <Target className="h-6 w-6" />
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-muted-foreground">Completed Bookings</p>
                <p className="text-2xl font-bold">{earningsData.completedBookings}</p>
                <p className="text-xs text-muted-foreground">
                  ₹{earningsData.averagePerBooking} average per booking
                </p>
              </div>
            </div>
          </MIUICardContent>
        </MIUICard>

        <MIUICard variant="filled" interactive>
          <MIUICardContent>
            <div className="flex items-center gap-4">
              <MIUIIconContainer variant="accent">
                <Gift className="h-6 w-6" />
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-muted-foreground">Bonus Eligible</p>
                <p className="text-2xl font-bold text-success-foreground">Yes</p>
                <p className="text-xs text-muted-foreground">
                  5 more bookings for next tier
                </p>
              </div>
            </div>
          </MIUICardContent>
        </MIUICard>
      </ResponsiveGrid>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            {/* Earnings Chart Placeholder */}
            <MIUICard variant="filled">
              <MIUICardHeader>
                <MIUIIconContainer variant="primary">
                  <BarChart3 className="h-5 w-5" />
                </MIUIIconContainer>
                <div>
                  <h3 className="text-lg font-semibold">Earnings Trend</h3>
                </div>
              </MIUICardHeader>
              <MIUICardContent>
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Earnings chart coming soon...</p>
                  </div>
                </div>
              </MIUICardContent>
            </MIUICard>

            {/* Performance Insights */}
            <MIUICard variant="filled">
              <MIUICardHeader>
                <MIUIIconContainer variant="success">
                  <Target className="h-5 w-5" />
                </MIUIIconContainer>
                <div>
                  <h3 className="text-lg font-semibold">Performance Insights</h3>
                </div>
              </MIUICardHeader>
              <MIUICardContent className="space-y-4">
                <MIUICard variant="outlined" className="p-4 border-success/30 bg-success/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="h-4 w-4 text-success-foreground" />
                    <span className="font-medium text-success-foreground">Best Performing Service</span>
                  </div>
                  <p className="text-success-foreground">{earningsData.bestPerformingService}</p>
                  <p className="text-sm text-success-foreground/80">44% of total earnings</p>
                </MIUICard>

                <MIUICard variant="outlined" className="p-4 border-primary/30 bg-primary/5">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-4 w-4 text-primary-foreground" />
                    <span className="font-medium text-primary-foreground">Growth Opportunity</span>
                  </div>
                  <p className="text-primary-foreground">Transportation Services</p>
                  <p className="text-sm text-primary-foreground/80">High demand, consider expanding</p>
                </MIUICard>

                <MIUICard variant="outlined" className="p-4 border-accent/30 bg-[#468b78]/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Gift className="h-4 w-4 text-accent-foreground" />
                    <span className="font-medium text-accent-foreground">Bonus Tier</span>
                  </div>
                  <p className="text-accent-foreground">Gold Member</p>
                  <p className="text-sm text-accent-foreground/80">5% extra on all bookings</p>
                </MIUICard>
              </MIUICardContent>
            </MIUICard>
          </div>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <ResponsiveGrid cols={{ default: 1 }} gap="md">
            {transactions.map((transaction) => (
              <MIUICard key={transaction.id} variant="filled">
                <MIUICardContent>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
                        <h3 className="font-medium truncate">{transaction.service}</h3>
                        <Badge className={`${getStatusColor(transaction.status)} border text-xs`}>
                          {transaction.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>Yajman: {transaction.yajman}</p>
                        <p className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Service Date: {new Date(transaction.date).toLocaleDateString()}
                        </p>
                        <p className="flex items-center gap-1">
                          <CreditCard className="h-3 w-3" />
                          Payout Date: {new Date(transaction.payoutDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="text-lg font-bold">₹{transaction.amount}</div>
                      <div className="text-sm text-muted-foreground">
                        {transaction.status === 'pending' ? 'Processing' : 'Paid Out'}
                      </div>
                    </div>
                  </div>
                </MIUICardContent>
              </MIUICard>
            ))}
          </ResponsiveGrid>
        </TabsContent>

        <TabsContent value="breakdown" className="space-y-4">
          <ResponsiveGrid cols={{ default: 1 }} gap="md">
            {serviceBreakdown.map((service, index) => (
              <MIUICard key={index} variant="filled">
                <MIUICardContent>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-3">
                    <h3 className="font-medium truncate">{service.name}</h3>
                    <div className="text-lg font-bold">₹{service.earnings.toLocaleString()}</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{service.bookings} bookings</span>
                      <span>{service.percentage}% of total earnings</span>
                    </div>
                    <div className="w-full bg-secondary/30 rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${service.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                </MIUICardContent>
              </MIUICard>
            ))}
          </ResponsiveGrid>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MIUIServiceProviderEarnings;