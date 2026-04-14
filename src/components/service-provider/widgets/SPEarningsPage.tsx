import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DollarSign, TrendingUp, FileText, Download } from 'lucide-react';
import SPEarningsSummary from './SPEarningsSummary';
import SPEarningsBreakdown from './SPEarningsBreakdown';
import SPEarningsTransactions from './SPEarningsTransactions';
import SPEarningsExports from './SPEarningsExports';
import { SPEarning } from '@/types/service';

// Mock data - matches legacy MIUI numbers
const mockEarnings: SPEarning[] = [
  {
    id: 1,
    date: "2024-01-20",
    service: "Riverside Stay Package",
    yajman: "Rajesh Kumar",
    amount: 2500,
    status: "completed",
    payoutDate: "2024-01-27"
  },
  {
    id: 2,
    date: "2024-01-18",
    service: "Complete Puja Samagri Kit",
    yajman: "Priya Sharma",
    amount: 850,
    status: "completed",
    payoutDate: "2024-01-25"
  },
  {
    id: 3,
    date: "2024-01-15",
    service: "Traditional Prasad Meals",
    yajman: "Amit Verma",
    amount: 150,
    status: "completed",
    payoutDate: "2024-01-22"
  },
  {
    id: 4,
    date: "2024-01-12",
    service: "Riverside Stay Package",
    yajman: "Sunita Devi",
    amount: 2500,
    status: "pending",
    payoutDate: "2024-02-05"
  },
  {
    id: 5,
    date: "2024-01-10",
    service: "Complete Puja Samagri Kit",
    yajman: "Manoj Tiwari",
    amount: 850,
    status: "completed",
    payoutDate: "2024-01-17"
  },
  {
    id: 6,
    date: "2024-01-08",
    service: "Traditional Prasad Meals",
    yajman: "Kavita Singh",
    amount: 150,
    status: "processing",
    payoutDate: "2024-02-02"
  },
  {
    id: 7,
    date: "2023-12-25",
    service: "Riverside Stay Package",
    yajman: "Deepak Gupta",
    amount: 2500,
    status: "completed",
    payoutDate: "2024-01-01"
  },
  {
    id: 8,
    date: "2023-12-20",
    service: "Complete Puja Samagri Kit",
    yajman: "Anita Mishra",
    amount: 850,
    status: "completed",
    payoutDate: "2023-12-27"
  }
];

const earningsSummary = {
  totalEarnings: 12350,
  thisMonth: 7000,
  lastMonth: 6250,
  pendingAmount: 2650,
  completedPayouts: 8,
  nextPayoutDate: "2024-02-05",
  growthPercentage: 12
};

const serviceBreakdown = [
  {
    service: "Riverside Stay Package",
    category: "stay" as const,
    earnings: 7500,
    percentage: 61,
    bookings: 3,
    averagePerBooking: 2500
  },
  {
    service: "Complete Puja Samagri Kit",
    category: "samagri" as const,
    earnings: 2550,
    percentage: 21,
    bookings: 3,
    averagePerBooking: 850
  },
  {
    service: "Traditional Prasad Meals",
    category: "food" as const,
    earnings: 300,
    percentage: 2,
    bookings: 2,
    averagePerBooking: 150
  }
];

const SPEarningsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [earnings] = useState<SPEarning[]>(mockEarnings);

  const handleExportTransactions = (format: string) => {
    console.log('Export transactions:', format);
  };

  const handleExportReports = (format: string, dateRange: string, reportType: string) => {
    console.log('Export reports:', { format, dateRange, reportType });
  };

  // Filter earnings by period for different views
  const getFilteredEarnings = (period: string) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    switch (period) {
      case 'this-month':
        return earnings.filter(e => {
          const date = new Date(e.date);
          return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });
      case 'last-month':
        return earnings.filter(e => {
          const date = new Date(e.date);
          return date.getMonth() === currentMonth - 1 && date.getFullYear() === currentYear;
        });
      case 'completed':
        return earnings.filter(e => e.status === 'completed');
      case 'pending':
        return earnings.filter(e => e.status === 'pending' || e.status === 'processing');
      default:
        return earnings;
    }
  };

  const displayedEarnings = getFilteredEarnings(activeTab === 'overview' ? 'all' : activeTab);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Payments</h1>
          <p className="text-muted-foreground mt-1">
            Track your revenue, manage payouts, and analyze financial performance
          </p>
        </div>
      </div>

      {/* Summary Section */}
      <SPEarningsSummary summary={earningsSummary} />

      {/* Detailed Views */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            <span className="hidden sm:inline">Overview</span>
            <span className="sm:hidden">All</span>
          </TabsTrigger>
          <TabsTrigger value="breakdown" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            <span className="hidden sm:inline">Breakdown</span>
            <span className="sm:hidden">By Service</span>
          </TabsTrigger>
          <TabsTrigger value="transactions" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Transactions</span>
            <span className="sm:hidden">History</span>
          </TabsTrigger>
          <TabsTrigger value="exports" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Reports</span>
            <span className="sm:hidden">Export</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <SPEarningsBreakdown 
              breakdownData={serviceBreakdown}
              totalEarnings={earningsSummary.totalEarnings}
            />
            <SPEarningsTransactions 
              transactions={displayedEarnings.slice(0, 5)}
              onExport={handleExportTransactions}
            />
          </div>
        </TabsContent>

        <TabsContent value="breakdown" className="mt-6">
          <SPEarningsBreakdown 
            breakdownData={serviceBreakdown}
            totalEarnings={earningsSummary.totalEarnings}
          />
        </TabsContent>

        <TabsContent value="transactions" className="mt-6">
          <SPEarningsTransactions 
            transactions={displayedEarnings}
            onExport={handleExportTransactions}
          />
        </TabsContent>

        <TabsContent value="exports" className="mt-6">
          <SPEarningsExports onExport={handleExportReports} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SPEarningsPage;