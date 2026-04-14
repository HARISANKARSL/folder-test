import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Download, TrendingUp, Clock, CheckCircle, Filter, Users, AlertCircle } from 'lucide-react';

const MIUIEarnings = () => {
  const [activeTab, setActiveTab] = useState('transactions');

  const earningsData = {
    totalEarnings: 18000,
    paidAmount: 15500,
    pendingAmount: 2500,
    repeatClientPercent: 45,
    growthPercent: 23
  };

  const transactions = [
    {
      id: 1,
      ritual: "Pitru Paksha",
      yajman: "Raj Kumar Gupta",
      amount: 2500,
      date: "2024-01-20",
      status: "paid",
      paymentMethod: "Cash"
    },
    {
      id: 2,
      ritual: "Griha Pravesh",
      yajman: "Anita Sharma",
      amount: 3000,
      date: "2024-01-18",
      status: "pending",
      paymentMethod: "UPI"
    },
    {
      id: 3,
      ritual: "Mundan Ceremony",
      yajman: "Vikash Singh",
      amount: 1500,
      date: "2024-01-15",
      status: "paid",
      paymentMethod: "Cash"
    },
    {
      id: 4,
      ritual: "Shraddh",
      yajman: "Ramesh Pandey",
      amount: 2000,
      date: "2024-01-12",
      status: "paid",
      paymentMethod: "Bank Transfer"
    },
    {
      id: 5,
      ritual: "Havan",
      yajman: "Sunita Devi",
      amount: 1800,
      date: "2024-01-10",
      status: "overdue",
      paymentMethod: "Cash"
    }
  ];

  const monthlyData = [
    { month: "Jan", year: "2024", amount: 18000, rituals: 12 },
    { month: "Dec", year: "2023", amount: 15000, rituals: 10 },
    { month: "Nov", year: "2023", amount: 12000, rituals: 8 },
    { month: "Oct", year: "2023", amount: 14000, rituals: 9 },
    { month: "Sep", year: "2023", amount: 16000, rituals: 11 },
    { month: "Aug", year: "2023", amount: 13000, rituals: 7 }
  ];

  const repeatClients = [
    {
      name: "Raj Kumar Gupta",
      rituals: 5,
      totalSpent: 12500,
      lastVisit: "2024-01-20",
      loyaltyLevel: "Gold"
    },
    {
      name: "Anita Sharma",
      rituals: 3,
      totalSpent: 8000,
      lastVisit: "2024-01-18",
      loyaltyLevel: "Silver"
    },
    {
      name: "Vikash Singh",
      rituals: 4,
      totalSpent: 6500,
      lastVisit: "2024-01-15",
      loyaltyLevel: "Silver"
    },
    {
      name: "Sunita Devi",
      rituals: 2,
      totalSpent: 4200,
      lastVisit: "2024-01-10",
      loyaltyLevel: "Bronze"
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <div className="flex items-center gap-1.5">
            <CheckCircle className="h-4 w-4 text-emerald-500" />
            <Badge className="bg-emerald-100 text-emerald-700 border-0 text-xs font-medium px-2.5 py-0.5 rounded-md">
              paid
            </Badge>
          </div>
        );
      case 'pending':
        return (
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-amber-500" />
            <Badge className="bg-amber-100 text-amber-700 border-0 text-xs font-medium px-2.5 py-0.5 rounded-md">
              pending
            </Badge>
          </div>
        );
      case 'overdue':
        return (
          <div className="flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <Badge className="bg-red-100 text-red-700 border-0 text-xs font-medium px-2.5 py-0.5 rounded-md">
              overdue
            </Badge>
          </div>
        );
      default:
        return null;
    }
  };

  const getLoyaltyBadge = (level: string) => {
    switch (level) {
      case 'Gold':
        return <Badge className="bg-amber-100 text-amber-700 border-0 text-xs font-medium px-3 py-1 rounded-lg">{level}</Badge>;
      case 'Silver':
        return <Badge className="bg-gray-100 text-gray-600 border-0 text-xs font-medium px-3 py-1 rounded-lg">{level}</Badge>;
      case 'Bronze':
        return <Badge className="bg-orange-100 text-orange-700 border-0 text-xs font-medium px-3 py-1 rounded-lg">{level}</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-600 border-0 text-xs font-medium px-3 py-1 rounded-lg">{level}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="text-[hsl(var(--accent))]">
            <BarChart3 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Earnings & Payments</h2>
            <p className="text-sm text-gray-500">Track your income and payment status</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="rounded-full h-9 px-4 text-sm font-medium border-gray-200 text-[hsl(var(--accent))] hover:bg-orange-50 hover:border-[hsl(var(--accent))]"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button
            className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-9 px-4 text-sm font-medium"
          >
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Stats Cards - Single container with dividers */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
          {/* Total Earnings */}
          <div className="p-5 flex items-center gap-4">
            <div className="text-[hsl(var(--accent))]">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Earnings</p>
              <p className="text-2xl font-bold text-gray-900">₹{earningsData.totalEarnings.toLocaleString()}</p>
            </div>
          </div>

          {/* Paid Amount */}
          <div className="p-5 flex items-center gap-4">
            <div className="text-emerald-500">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Paid Amount</p>
              <p className="text-2xl font-bold text-emerald-600">₹{earningsData.paidAmount.toLocaleString()}</p>
            </div>
          </div>

          {/* Pending Amount */}
          <div className="p-5 flex items-center gap-4">
            <div className="text-gray-400">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Pending Amount</p>
              <p className="text-2xl font-bold text-gray-900">₹{earningsData.pendingAmount.toLocaleString()}</p>
            </div>
          </div>

          {/* Repeat Clients */}
          <div className="p-5 flex items-center gap-4">
            <div className="text-[hsl(var(--accent))]">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Repeat Clients</p>
              <p className="text-2xl font-bold text-gray-900">{earningsData.repeatClientPercent}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <Tabs defaultValue="transactions" className="space-y-5">
        <TabsList className="w-full bg-neutral-200 rounded-2xl p-1 h-auto">
          <TabsTrigger
            value="transactions"
            className="flex-1 rounded-lg py-2.5 text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm"
          >
            Transactions
          </TabsTrigger>
          <TabsTrigger
            value="monthly"
            className="flex-1 rounded-lg py-2.5 text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm"
          >
            Monthly
          </TabsTrigger>
          <TabsTrigger
            value="clients"
            className="flex-1 rounded-lg py-2.5 text-sm font-medium data-[state=active]:bg-white data-[state=active]:shadow-sm"
          >
            Clients
          </TabsTrigger>
        </TabsList>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="text-[hsl(var(--accent))]">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Payment Transactions</h3>
                  <p className="text-xs text-gray-500">Recent payment history</p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-t border-gray-100 hover:bg-transparent">
                    <TableHead className="font-medium text-gray-600 py-3 px-6">Ritual</TableHead>
                    <TableHead className="font-medium text-gray-600 py-3">Yajman</TableHead>
                    <TableHead className="font-medium text-gray-600 py-3">Amount</TableHead>
                    <TableHead className="font-medium text-gray-600 py-3">Date</TableHead>
                    <TableHead className="font-medium text-gray-600 py-3">Method</TableHead>
                    <TableHead className="font-medium text-gray-600 py-3">Status</TableHead>
                    <TableHead className="font-medium text-gray-600 py-3">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id} className="hover:bg-gray-50/50 border-gray-100">
                      <TableCell className="font-medium text-gray-900 py-4 px-6">{transaction.ritual}</TableCell>
                      <TableCell className="text-gray-600 py-4">{transaction.yajman}</TableCell>
                      <TableCell className="font-semibold text-gray-900 py-4">
                        ₹{transaction.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-gray-600 py-4">{transaction.date}</TableCell>
                      <TableCell className="text-gray-600 py-4">{transaction.paymentMethod}</TableCell>
                      <TableCell className="py-4">{getStatusBadge(transaction.status)}</TableCell>
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          {transaction.status === 'pending' && (
                            <button className="text-sm font-medium text-amber-600 hover:text-amber-700">
                              Remind
                            </button>
                          )}
                          <button className="text-sm font-medium text-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]/80">
                            View
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        {/* Monthly Tab */}
        <TabsContent value="monthly" className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="text-[hsl(var(--accent))]">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Monthly Earnings</h3>
                  <p className="text-xs text-gray-500">Earnings breakdown by month</p>
                </div>
              </div>
            </div>

            <div className="p-5 pt-0 space-y-3">
              {monthlyData.map((month, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                      <span className="text-sm font-bold text-[hsl(var(--accent))]">{month.month.slice(0, 1)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{month.month} {month.year}</p>
                      <p className="text-xs text-gray-500">{month.rituals} rituals performed</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-[hsl(var(--accent))]">₹{month.amount.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Clients Tab */}
        <TabsContent value="clients" className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="text-[hsl(var(--accent))]">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Top Repeat Clients</h3>
                  <p className="text-xs text-gray-500">Your most valuable clients</p>
                </div>
              </div>
            </div>

            <div className="p-5 pt-0 space-y-3">
              {repeatClients.map((client, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[hsl(var(--accent))] rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-white">{client.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{client.name}</p>
                      <p className="text-xs text-gray-500">{client.rituals} rituals • Last: {client.lastVisit}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900">₹{client.totalSpent.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">Total spent</p>
                    </div>
                    {getLoyaltyBadge(client.loyaltyLevel)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MIUIEarnings;
