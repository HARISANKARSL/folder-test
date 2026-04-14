import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, CheckCircle } from 'lucide-react';
import { SPBooking } from '@/types/service';

interface SPBookingTabsProps {
  bookings: SPBooking[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  children: React.ReactNode;
}

const SPBookingTabs: React.FC<SPBookingTabsProps> = ({
  bookings,
  activeTab,
  onTabChange,
  children
}) => {
  const todayBookings = bookings.filter(b => {
    const today = new Date().toDateString();
    return new Date(b.ritualDate).toDateString() === today;
  });

  const upcomingBookings = bookings.filter(b => {
    const today = new Date();
    const ritualDate = new Date(b.ritualDate);
    return ritualDate > today;
  });

  const completedBookings = bookings.filter(b => b.status === 'completed');

  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
      <TabsList className="grid w-full grid-cols-3 mb-6">
        <TabsTrigger value="today" className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          <span className="hidden sm:inline">Today</span>
          <Badge variant="secondary" className="ml-1">
            {todayBookings.length}
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="upcoming" className="flex items-center gap-2">
          <Clock className="h-4 w-4" />
          <span className="hidden sm:inline">Upcoming</span>
          <Badge variant="secondary" className="ml-1">
            {upcomingBookings.length}
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="completed" className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Completed</span>
          <Badge variant="secondary" className="ml-1">
            {completedBookings.length}
          </Badge>
        </TabsTrigger>
      </TabsList>

      {children}
    </Tabs>
  );
};

export default SPBookingTabs;