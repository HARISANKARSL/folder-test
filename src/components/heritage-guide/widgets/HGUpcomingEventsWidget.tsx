import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, MapPin, Users, Eye } from 'lucide-react';

interface Event {
  id: string;
  title: string;
  type: 'ceremony' | 'consultation' | 'workshop' | 'festival';
  date: string;
  time: string;
  location: string;
  attendees: number;
  status: 'scheduled' | 'in-progress' | 'completed';
}

const HGUpcomingEventsWidget: React.FC = () => {
  const events: Event[] = [
    {
      id: '1',
      title: 'Griha Pravesh Ceremony',
      type: 'ceremony',
      date: 'Today',
      time: '11:00 AM',
      location: 'Dwarka, Delhi',
      attendees: 25,
      status: 'scheduled'
    },
    {
      id: '2',
      title: 'Heritage Consultation',
      type: 'consultation',
      date: 'Tomorrow',
      time: '3:00 PM',
      location: 'Online',
      attendees: 4,
      status: 'scheduled'
    },
    {
      id: '3',
      title: 'Family History Workshop',
      type: 'workshop',
      date: 'Feb 15',
      time: '10:00 AM',
      location: 'Community Center',
      attendees: 40,
      status: 'scheduled'
    },
    {
      id: '4',
      title: 'Makar Sankranti Celebration',
      type: 'festival',
      date: 'Feb 18',
      time: '6:00 AM',
      location: 'Ganga Ghat',
      attendees: 150,
      status: 'scheduled'
    }
  ];

  const getTypeColor = (type: Event['type']) => {
    switch (type) {
      case 'ceremony':
        return 'bg-blue-500';
      case 'consultation':
        return 'bg-green-500';
      case 'workshop':
        return 'bg-purple-500';
      case 'festival':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTypeLabel = (type: Event['type']) => {
    switch (type) {
      case 'ceremony':
        return 'Ceremony';
      case 'consultation':
        return 'Consultation';
      case 'workshop':
        return 'Workshop';
      case 'festival':
        return 'Festival';
      default:
        return type;
    }
  };

  const getStatusColor = (status: Event['status']) => {
    switch (status) {
      case 'scheduled':
        return 'outline';
      case 'in-progress':
        return 'default';
      case 'completed':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Upcoming Events
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {events.map((event) => (
            <div key={event.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{event.title}</h4>
                    <Badge variant="outline" className="text-xs">
                      {getTypeLabel(event.type)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>{event.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{event.time}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      <span>{event.attendees} attendees</span>
                    </div>
                  </div>
                </div>
                <Badge variant={getStatusColor(event.status)}>
                  {event.status}
                </Badge>
              </div>
              
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getTypeColor(event.type)}`} />
                <Button variant="outline" size="sm" className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  View Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default HGUpcomingEventsWidget;