import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  IndianRupee,
  Clock,
  Star,
  TrendingUp,
  MapPin,
  Users,
  Plus,
  Bell,
  Activity,
  Phone,
  CheckCircle
} from 'lucide-react';
import ServiceProviderBanner from './ServiceProviderBanner';

const MIUIServiceProviderDashboard = () => {
  const todaysBookings = [
    {
      id: 1,
      service: "Riverside Stay Package",
      yajman: "Rajesh Sharma",
      time: "2:00 PM - 4:00 PM",
      status: "confirmed",
      phone: "+91 98765 43210"
    },
    {
      id: 2,
      service: "Puja Samagri Kit",
      yajman: "Priya Gupta",
      time: "6:00 AM - 8:00 AM",
      status: "pending",
      phone: "+91 87654 32109"
    },
    {
      id: 3,
      service: "Transportation Service",
      yajman: "Amit Verma",
      time: "5:00 PM - 7:00 PM",
      status: "confirmed",
      phone: "+91 76543 21098"
    }
  ];

  const recentActivities = [
    {
      action: "New booking for Ghat Stay Package by Suresh Kumar",
      time: "2 hours ago",
      type: "booking"
    },
    {
      action: "Received 5-star rating for Food Service",
      time: "4 hours ago",
      type: "rating"
    },
    {
      action: "Service 'River Boat Ride' approved by admin",
      time: "1 day ago",
      type: "approval"
    },
    {
      action: "Payment received for completed service",
      time: "2 days ago",
      type: "payment"
    }
  ];

  const topServiceAreas = [
    { name: "Dashashwamedh Ghat", bookings: 8 },
    { name: "Manikarnika Ghat", bookings: 5 },
    { name: "Assi Ghat", bookings: 3 }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Confirmed</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Pending</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getActivityDot = (type: string) => {
    switch (type) {
      case 'booking':
        return 'bg-blue-500';
      case 'rating':
        return 'bg-yellow-500';
      case 'approval':
        return 'bg-green-500';
      case 'payment':
        return 'bg-[#468b78]';
      default:
        return 'bg-gray-400';
    }
  };

  // Stats data
  const todayBookingsCount = 3;
  const thisWeekBookings = 12;
  const pendingRequests = 2;
  const totalServices = 7;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <ServiceProviderBanner
        todayBookings={todayBookingsCount}
        thisWeekBookings={thisWeekBookings}
        pendingRequests={pendingRequests}
        totalServices={totalServices}
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold text-gray-900">{todayBookingsCount}</p>
                <p className="text-xs text-muted-foreground">Today's Bookings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                <IndianRupee className="h-5 w-5 text-green-600" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold text-gray-900">₹28,450</p>
                <p className="text-xs text-muted-foreground">Monthly Earnings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold text-gray-900">{totalServices}</p>
                <p className="text-xs text-muted-foreground">Active Services</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-white border-amber-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                <Star className="h-5 w-5 text-amber-600" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold text-gray-900">4.8</p>
                <p className="text-xs text-muted-foreground">Avg Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid - Sidebar on LEFT */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar */}
        <div className="space-y-4 order-2 lg:order-1">
          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#468b78]/10 flex items-center justify-center">
                  <Plus className="h-4 w-4 text-[#468b78]" />
                </div>
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full justify-start text-sm h-10 bg-[#468b78] hover:bg-[#468b78]/90 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Request New Service
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm h-10 border-[#468b78]/30 text-[#468b78] hover:bg-[#468b78]/10 hover:border-[#468b78]">
                <TrendingUp className="h-4 w-4 mr-2" />
                View Analytics
              </Button>
              {/* Manage Notifications - Not implemented yet
              <Button variant="outline" className="w-full justify-start text-sm h-10 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300">
                <Bell className="h-4 w-4 mr-2" />
                Manage Notifications
              </Button>
              */}
            </CardContent>
          </Card>

          {/* This Month Stats */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </div>
                This Month
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Bookings</span>
                <span className="font-semibold">18</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Completed</span>
                <span className="font-semibold">15</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Satisfaction</span>
                <span className="font-semibold flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  4.8
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Repeat Customers</span>
                <span className="font-semibold">7</span>
              </div>
            </CardContent>
          </Card>

          {/* Festival Alert */}
          <Card className="bg-gradient-to-br from-amber-50 to-white border-amber-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Bell className="h-4 w-4 text-amber-600" />
                </div>
                Festival Alert
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">
                Pitru Paksha starts in 12 days. Bookings expected to increase significantly.
              </p>
              <Button size="sm" className="w-full bg-[#468b78] hover:bg-[#468b78]/90">
                Add Special Offers
              </Button>
            </CardContent>
          </Card>

          {/* Top Service Areas */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <MapPin className="h-4 w-4 text-blue-600" />
                </div>
                Top Service Areas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {topServiceAreas.map((area, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-sm truncate flex-1 mr-2">{area.name}</span>
                  <Badge variant="secondary" className="text-xs flex-shrink-0">
                    {area.bookings} bookings
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Main Content - Right Side */}
        <div className="lg:col-span-3 space-y-6 order-1 lg:order-2">
          {/* Today's Bookings */}
          <Card>
            <CardHeader className="border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Today's Bookings</CardTitle>
                  <p className="text-sm text-muted-foreground">{todaysBookings.length} scheduled services</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {todaysBookings.map((booking) => (
                  <div key={booking.id} className="p-4 hover:bg-gray-50/50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                          <Clock className="h-5 w-5 text-gray-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900">{booking.service}</p>
                          <p className="text-sm text-muted-foreground">Yajman: {booking.yajman}</p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {booking.time}
                            </span>
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {booking.phone}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {getStatusBadge(booking.status)}
                        <Button size="sm" variant="outline">
                          Contact
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader className="border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#468b78]/10 flex items-center justify-center">
                  <Activity className="h-5 w-5 text-[#468b78]" />
                </div>
                <div>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                  <p className="text-sm text-muted-foreground">Latest updates and notifications</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {recentActivities.map((activity, index) => (
                  <div key={index} className="p-4 flex items-start gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${getActivityDot(activity.type)}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{activity.action}</p>
                      <span className="text-xs text-muted-foreground">{activity.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MIUIServiceProviderDashboard;
