/**
 * @deprecated This component will be replaced by modular booking widgets.
 * Future replacement: SPBookingCalendar + SPBookingList + modals
 * Keep until USE_NEW_SP_BOOKINGS feature flag is enabled.
 */
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  Calendar as CalendarIcon,
  Phone, 
  MessageCircle, 
  CheckCircle, 
  Clock, 
  MapPin, 
  User,
  Filter,
  Download,
  Search
} from 'lucide-react';
import { format } from 'date-fns';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUICardActions, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import ResponsiveGrid from '@/components/ui/ResponsiveGrid';

const MIUIBookings = () => {
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [activeFilter, setActiveFilter] = useState('all');

  const bookings = [
    {
      id: 1,
      yajmanName: "Rajesh Sharma",
      panditName: "Pandit Manoj Kumar",
      service: "Riverside Stay Package",
      ritualDate: "2024-02-15",
      bookingDate: "2024-02-10",
      status: "upcoming",
      location: "Dashashwamedh Ghat",
      amount: 2500,
      phone: "+91 98765 43210",
      ritualType: "Pitra Paksha"
    },
    {
      id: 2,
      yajmanName: "Priya Gupta",
      panditName: "Pandit Raj Kishore",
      service: "Complete Puja Samagri Kit",
      ritualDate: "2024-02-12",
      bookingDate: "2024-02-08",
      status: "completed",
      location: "Assi Ghat",
      amount: 850,
      phone: "+91 87654 32109",
      ritualType: "Shraddh"
    },
    {
      id: 3,
      yajmanName: "Amit Verma",
      panditName: "Pandit Suresh Tiwari",
      service: "Transportation Service",
      ritualDate: "2024-02-20",
      bookingDate: "2024-02-14",
      status: "upcoming",
      location: "Multiple Ghats",
      amount: 300,
      phone: "+91 76543 21098",
      ritualType: "Ganga Aarti"
    },
    {
      id: 4,
      yajmanName: "Sunita Joshi",
      panditName: "Pandit Ramesh Pandey",
      service: "Traditional Prasad Meals",
      ritualDate: "2024-02-08",
      bookingDate: "2024-02-05",
      status: "completed",
      location: "Kashi Vishwanath",
      amount: 150,
      phone: "+91 65432 10987",
      ritualType: "Rudrabhishek"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-primary/10 text-primary-foreground border-primary/30';
      case 'completed':
        return 'bg-success/10 text-success-foreground border-success/30';
      case 'cancelled':
        return 'bg-destructive/10 text-destructive-foreground border-destructive/30';
      case 'pending':
        return 'bg-warning/10 text-warning-foreground border-warning/30';
      default:
        return 'bg-secondary/30 text-foreground border-border';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <Clock className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusIconVariant = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'primary';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'warning';
      default:
        return 'primary';
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (activeFilter === 'all') return true;
    return booking.status === activeFilter;
  });

  const handleMarkComplete = (bookingId: number) => {
    console.log('Marking booking as complete:', bookingId);
  };

  const handleContactUser = (phone: string, name: string) => {
    console.log('Contacting user:', name, phone);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer>
            <CalendarIcon className="h-6 w-6" />
          </MIUIIconContainer>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold">Bookings</h2>
            <p className="text-sm text-muted-foreground">Manage your service bookings</p>
          </div>
        </MIUICardHeader>
        <MIUICardActions>
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
            <Download className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
                <CalendarIcon className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">
                  {selectedDate ? format(selectedDate, "MMM dd") : "Pick date"}
                </span>
                <span className="sm:hidden">Date</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </MIUICardActions>
      </MIUICard>

      {/* Filters and Search */}
      <MIUICard variant="filled">
        <MIUICardContent>
          <div className="flex flex-col gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by yajman name, service, or ritual..." className="pl-9" />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Select value={activeFilter} onValueChange={setActiveFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Bookings</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
              <Tabs value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
                <TabsList className="grid w-full grid-cols-2 sm:w-auto">
                  <TabsTrigger value="list">List View</TabsTrigger>
                  <TabsTrigger value="calendar">Calendar View</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </MIUICardContent>
      </MIUICard>

      {/* Bookings Content */}
      <Tabs value={viewMode} onValueChange={(value: any) => setViewMode(value)}>
        <TabsContent value="list" className="space-y-4">
          <ResponsiveGrid cols={{ default: 1 }} gap="md">
            {filteredBookings.map((booking) => (
              <MIUICard key={booking.id} variant="filled">
                <MIUICardHeader>
                  <MIUIIconContainer variant={getStatusIconVariant(booking.status)}>
                    {getStatusIcon(booking.status)}
                  </MIUIIconContainer>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-base sm:text-lg truncate">{booking.service}</h3>
                      <div className="text-right flex-shrink-0">
                        <div className="text-lg font-bold">₹{booking.amount}</div>
                        <div className="text-sm text-muted-foreground">Total Amount</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={`${getStatusColor(booking.status)} border text-xs`}>
                        {booking.status}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        Ritual: {booking.ritualType} • Booked on {format(new Date(booking.bookingDate), "MMM dd, yyyy")}
                      </span>
                    </div>
                  </div>
                </MIUICardHeader>

                <MIUICardContent>
                  <ResponsiveGrid cols={{ default: 1, md: 3 }} gap="sm" className="mb-4">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{booking.yajmanName}</div>
                        <div className="text-xs text-muted-foreground">Yajman</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{booking.panditName}</div>
                        <div className="text-xs text-muted-foreground">Pandit</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{booking.location}</div>
                        <div className="text-xs text-muted-foreground">Location</div>
                      </div>
                    </div>
                  </ResponsiveGrid>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        Ritual Date: {format(new Date(booking.ritualDate), "MMM dd, yyyy")}
                      </span>
                    </div>
                  </div>
                </MIUICardContent>

                <MIUICardActions>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleContactUser(booking.phone, booking.yajmanName)}
                    className="flex-1"
                  >
                    <Phone className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Contact</span>
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1">
                    <MessageCircle className="h-4 w-4 mr-1" />
                    <span className="hidden sm:inline">Chat</span>
                  </Button>
                  {booking.status === 'upcoming' && (
                    <Button 
                      size="sm"
                      onClick={() => handleMarkComplete(booking.id)}
                      className="flex-1"
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">Mark Complete</span>
                      <span className="sm:hidden">Complete</span>
                    </Button>
                  )}
                </MIUICardActions>
              </MIUICard>
            ))}
          </ResponsiveGrid>
        </TabsContent>

        <TabsContent value="calendar">
          <MIUICard variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant="primary">
                <CalendarIcon className="h-5 w-5" />
              </MIUIIconContainer>
              <div>
                <h3 className="text-lg font-semibold">Calendar View</h3>
                <p className="text-sm text-muted-foreground">View your bookings in calendar format</p>
              </div>
            </MIUICardHeader>
            <MIUICardContent>
              <div className="flex justify-center items-center h-64">
                <p className="text-muted-foreground">Calendar view coming soon...</p>
              </div>
            </MIUICardContent>
          </MIUICard>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MIUIBookings;