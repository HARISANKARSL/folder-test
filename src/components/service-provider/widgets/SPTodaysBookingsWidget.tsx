import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import type { SPBooking } from '@/types/service';

interface SPTodaysBookingsWidgetProps {
  className?: string;
}

const SPTodaysBookingsWidget: React.FC<SPTodaysBookingsWidgetProps> = ({ className }) => {
  const todaysBookings: Array<Pick<SPBooking, 'id' | 'service' | 'yajmanName' | 'status'> & { time: string }> = [
    {
      id: 1,
      service: "Riverside Stay Package",
      yajmanName: "Rajesh Sharma",
      time: "2:00 PM - 4:00 PM",
      status: "upcoming"
    },
    {
      id: 2,
      service: "Puja Samagri Kit", 
      yajmanName: "Priya Gupta",
      time: "6:00 AM - 8:00 AM",
      status: "pending"
    },
    {
      id: 3,
      service: "Transportation Service",
      yajmanName: "Amit Verma", 
      time: "5:00 PM - 7:00 PM",
      status: "upcoming"
    }
  ];

  const getStatusColor = (status: SPBooking['status']) => {
    switch (status) {
      case 'upcoming':
        return 'bg-success/10 text-success-foreground border-success/30';
      case 'pending':
        return 'bg-warning/10 text-warning-foreground border-warning/30';
      default:
        return 'bg-secondary/30 text-foreground border-border';
    }
  };

  return (
    <div className={className}>
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer variant="primary">
            <Calendar className="h-5 w-5" />
          </MIUIIconContainer>
          <div>
            <h3 className="text-lg font-semibold">Today's Bookings</h3>
            <p className="text-sm text-muted-foreground">{todaysBookings.length} scheduled services</p>
          </div>
        </MIUICardHeader>
        <MIUICardContent>
          <div className="space-y-3">
            {todaysBookings.map((booking) => (
              <MIUICard key={booking.id} variant="outlined" className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Clock className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm sm:text-base truncate">{booking.service}</p>
                      <p className="text-sm text-muted-foreground truncate">Yajman: {booking.yajmanName}</p>
                      <p className="text-xs text-muted-foreground">{booking.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge className={`${getStatusColor(booking.status)} border text-xs`}>
                      {booking.status}
                    </Badge>
                    <Button size="sm" variant="outline">
                      Contact
                    </Button>
                  </div>
                </div>
              </MIUICard>
            ))}
          </div>
        </MIUICardContent>
      </MIUICard>
    </div>
  );
};

export default SPTodaysBookingsWidget;