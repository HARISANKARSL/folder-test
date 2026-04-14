import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Search,
  Filter,
  Inbox,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  DollarSign,
  Eye,
  MessageSquare
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { SPBooking } from '@/types/service';

// Mock data
const mockBookings: SPBooking[] = [
  {
    id: 1,
    yajmanName: "Rajesh Kumar",
    panditName: "Pandit Sharma",
    service: "Riverside Stay Package",
    ritualDate: new Date().toISOString(),
    bookingDate: "2024-01-15",
    status: "upcoming",
    location: "Dashashwamedh Ghat, Varanasi",
    amount: 2500,
    phone: "+91 98765 43210",
    ritualType: "Ganga Aarti"
  },
  {
    id: 2,
    yajmanName: "Priya Sharma",
    panditName: "Pandit Gupta",
    service: "Complete Puja Samagri Kit",
    ritualDate: new Date(Date.now() + 86400000).toISOString(),
    bookingDate: "2024-01-14",
    status: "upcoming",
    location: "Multiple Locations",
    amount: 850,
    phone: "+91 87654 32109",
    ritualType: "Satyanarayan Puja"
  },
  {
    id: 3,
    yajmanName: "Amit Verma",
    panditName: "Pandit Singh",
    service: "Traditional Prasad Meals",
    ritualDate: new Date(Date.now() - 86400000).toISOString(),
    bookingDate: "2024-01-10",
    status: "completed",
    location: "Near Kashi Vishwanath",
    amount: 150,
    phone: "+91 76543 21098",
    ritualType: "Pradosh Vrat"
  },
  {
    id: 4,
    yajmanName: "Sunita Devi",
    panditName: "Pandit Mishra",
    service: "Riverside Stay Package",
    ritualDate: new Date(Date.now() + 172800000).toISOString(),
    bookingDate: "2024-01-12",
    status: "pending",
    location: "Dashashwamedh Ghat, Varanasi",
    amount: 2500,
    phone: "+91 65432 10987",
    ritualType: "Rudrabhishek"
  },
  {
    id: 5,
    yajmanName: "Manoj Tiwari",
    panditName: "Pandit Pandey",
    service: "Complete Puja Samagri Kit",
    ritualDate: new Date(Date.now() - 172800000).toISOString(),
    bookingDate: "2024-01-08",
    status: "completed",
    location: "Multiple Locations",
    amount: 850,
    phone: "+91 54321 09876",
    ritualType: "Hanuman Chalisa Path"
  }
];

const SPBookingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<SPBooking | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [bookings] = useState<SPBooking[]>(mockBookings);

  // Filter bookings
  const filteredBookings = useMemo(() => {
    let filtered = [...bookings];

    // Filter by tab
    const today = new Date();
    const todayStr = today.toDateString();

    switch (activeTab) {
      case 'today':
        filtered = filtered.filter(b => new Date(b.ritualDate).toDateString() === todayStr);
        break;
      case 'upcoming':
        filtered = filtered.filter(b => new Date(b.ritualDate) > today && b.status !== 'completed');
        break;
      case 'completed':
        filtered = filtered.filter(b => b.status === 'completed');
        break;
      case 'pending':
        filtered = filtered.filter(b => b.status === 'pending');
        break;
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(b =>
        b.yajmanName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.ritualType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(b => b.status === statusFilter);
    }

    return filtered;
  }, [bookings, activeTab, searchTerm, statusFilter]);

  // Calculate stats
  const todayBookings = bookings.filter(b =>
    new Date(b.ritualDate).toDateString() === new Date().toDateString()
  );
  const upcomingCount = bookings.filter(b => new Date(b.ritualDate) > new Date() && b.status !== 'completed').length;
  const completedCount = bookings.filter(b => b.status === 'completed').length;
  const totalRevenue = bookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + b.amount, 0);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Upcoming</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">Pending</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-700 border-green-200">Completed</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-700 border-red-200">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleViewDetails = (booking: SPBooking) => {
    setSelectedBooking(booking);
    setDetailsModalOpen(true);
  };

  const handleContact = (booking: SPBooking) => {
    setSelectedBooking(booking);
    setContactModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">My Bookings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your service bookings and customer communications
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{todayBookings.length}</p>
                <p className="text-xs text-muted-foreground">Today's Bookings</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-white border-amber-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{upcomingCount}</p>
                <p className="text-xs text-muted-foreground">Upcoming</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{completedCount}</p>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-[#468b78]/10 to-white border-[#468b78]/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#468b78]/20 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-[#468b78]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">₹{totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="border-b border-gray-100 pb-4">
          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <TabsList className="bg-gray-100/80 p-1 h-auto flex-wrap">
                <TabsTrigger value="all" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2">
                  All Bookings
                </TabsTrigger>
                <TabsTrigger value="today" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2">
                  Today
                </TabsTrigger>
                <TabsTrigger value="upcoming" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2">
                  Upcoming
                </TabsTrigger>
                <TabsTrigger value="pending" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2">
                  Pending
                </TabsTrigger>
                <TabsTrigger value="completed" className="data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 py-2">
                  Completed
                </TabsTrigger>
              </TabsList>

              {/* Search and Filter */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search bookings..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full sm:w-64"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-40">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Tabs>
        </CardHeader>

        <CardContent className="p-0">
          {filteredBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Inbox className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings found</h3>
              <p className="text-muted-foreground text-center max-w-sm">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try adjusting your search or filter criteria'
                  : 'New bookings will appear here when customers book your services'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="p-4 lg:p-6 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Left: Main Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{booking.service}</h3>
                        {getStatusBadge(booking.status)}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <User className="h-4 w-4 flex-shrink-0" />
                          <span className="truncate">{booking.yajmanName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="h-4 w-4 flex-shrink-0" />
                          <span>{formatDate(booking.ritualDate)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4 flex-shrink-0" />
                          <span className="truncate">{booking.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Phone className="h-4 w-4 flex-shrink-0" />
                          <span>{booking.phone}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-3">
                        <Badge variant="secondary" className="text-xs">
                          {booking.ritualType}
                        </Badge>
                        <span className="font-semibold text-[#468b78]">
                          ₹{booking.amount.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-2 lg:flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(booking)}
                        className="flex-1 lg:flex-none"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleContact(booking)}
                        className="flex-1 lg:flex-none"
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Contact
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Modal */}
      <Dialog open={detailsModalOpen} onOpenChange={setDetailsModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-lg">{selectedBooking.service}</h3>
                  {getStatusBadge(selectedBooking.status)}
                </div>
                <p className="text-sm text-muted-foreground">{selectedBooking.ritualType}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Customer</p>
                  <p className="font-medium">{selectedBooking.yajmanName}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="font-medium">{selectedBooking.phone}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Date</p>
                  <p className="font-medium">{formatDate(selectedBooking.ritualDate)}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Amount</p>
                  <p className="font-medium text-[#468b78]">₹{selectedBooking.amount.toLocaleString()}</p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="font-medium">{selectedBooking.location}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Heritage Guide</p>
                <p className="font-medium">{selectedBooking.panditName}</p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsModalOpen(false)}>
              Close
            </Button>
            <Button onClick={() => {
              setDetailsModalOpen(false);
              if (selectedBooking) handleContact(selectedBooking);
            }} className="bg-[#468b78] hover:bg-[#468b78]/90">
              Contact Customer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Contact Modal */}
      <Dialog open={contactModalOpen} onOpenChange={setContactModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Contact Customer</DialogTitle>
            <DialogDescription>
              Send a message to {selectedBooking?.yajmanName}
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-muted-foreground mb-1">Phone Number</p>
                <p className="font-medium">{selectedBooking.phone}</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <Textarea
                  placeholder="Type your message here..."
                  rows={4}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setContactModalOpen(false)}>
              Cancel
            </Button>
            <Button className="bg-[#468b78] hover:bg-[#468b78]/90">
              Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SPBookingsPage;
