import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Phone, MapPin, Calendar, Clock, MessageCircle, Edit } from 'lucide-react';
import { SPBooking } from '@/types/service';

interface SPBookingListProps {
  bookings: SPBooking[];
  onContactCustomer: (booking: SPBooking) => void;
  onUpdateStatus: (booking: SPBooking) => void;
}

const SPBookingList: React.FC<SPBookingListProps> = ({
  bookings,
  onContactCustomer,
  onUpdateStatus
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'default';
      case 'completed': return 'secondary';
      case 'cancelled': return 'destructive';
      case 'pending': return 'outline';
      default: return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (bookings.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p className="text-lg font-medium">No bookings found</p>
        <p className="text-sm">Bookings matching your criteria will appear here.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {bookings.map((booking) => (
        <Card key={booking.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>
                    {booking.yajmanName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg">{booking.yajmanName}</CardTitle>
                  <p className="text-sm text-muted-foreground">{booking.service}</p>
                </div>
              </div>
              <Badge variant={getStatusColor(booking.status)}>
                {booking.status}
              </Badge>
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid gap-3 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>{formatDate(booking.ritualDate)}</span>
                <Clock className="h-4 w-4 text-muted-foreground ml-2" />
                <span>{formatTime(booking.ritualDate)}</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{booking.location}</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{booking.phone}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Ritual Type:</span>
                <span className="text-sm font-medium">{booking.ritualType}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Amount:</span>
                <span className="text-lg font-semibold text-primary">₹{booking.amount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onContactCustomer(booking)}
                className="flex items-center gap-2"
              >
                <MessageCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Contact</span>
              </Button>
              
              {booking.status !== 'completed' && booking.status !== 'cancelled' && (
                <Button
                  size="sm"
                  onClick={() => onUpdateStatus(booking)}
                  className="flex items-center gap-2"
                >
                  <Edit className="h-4 w-4" />
                  <span className="hidden sm:inline">Update Status</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default SPBookingList;