import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, Users, Clock } from 'lucide-react';

interface UpcomingRitual {
  id: string;
  name: string;
  type: string;
  date: string;
  time: string;
  location: string;
  family: string;
  attendees: number;
  status: 'confirmed' | 'pending' | 'tentative';
  priority: 'high' | 'medium' | 'low';
}

const HGRitualsUpcoming: React.FC = () => {
  const upcomingRituals: UpcomingRitual[] = [
    {
      id: '1',
      name: 'Griha Pravesh',
      type: 'House Blessing',
      date: 'Tomorrow',
      time: '9:00 AM',
      location: 'Sector 15, Noida',
      family: 'Sharma Family',
      attendees: 25,
      status: 'confirmed',
      priority: 'high'
    },
    {
      id: '2',
      name: 'Mundan Ceremony',
      type: 'Child Ritual',
      date: 'Dec 25',
      time: '11:30 AM',
      location: 'Karol Bagh, Delhi',
      family: 'Gupta Family',
      attendees: 40,
      status: 'confirmed',
      priority: 'medium'
    },
    {
      id: '3',
      name: 'Satyanarayan Katha',
      type: 'Prayer Ceremony',
      date: 'Dec 27',
      time: '6:00 PM',
      location: 'Dwarka, Delhi',
      family: 'Verma Family',
      attendees: 60,
      status: 'pending',
      priority: 'medium'
    },
    {
      id: '4',
      name: 'Vivah Sanskar',
      type: 'Wedding',
      date: 'Jan 2',
      time: '7:00 PM',
      location: 'Gurgaon',
      family: 'Singh Family',
      attendees: 200,
      status: 'tentative',
      priority: 'high'
    }
  ];

  const getStatusColor = (status: UpcomingRitual['status']) => {
    switch (status) {
      case 'confirmed':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'tentative':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getPriorityColor = (priority: UpcomingRitual['priority']) => {
    switch (priority) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'default';
      case 'low':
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
          Upcoming Rituals
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {upcomingRituals.map((ritual) => (
            <div key={ritual.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-medium text-sm">{ritual.name}</h4>
                  <p className="text-xs text-muted-foreground">{ritual.type}</p>
                </div>
                <div className="flex gap-1">
                  <Badge variant={getPriorityColor(ritual.priority)} className="text-xs">
                    {ritual.priority}
                  </Badge>
                  <Badge variant={getStatusColor(ritual.status)} className="text-xs">
                    {ritual.status}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  <span>{ritual.date} at {ritual.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3 w-3" />
                  <span>{ritual.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-3 w-3" />
                  <span>{ritual.family} • {ritual.attendees} attendees</span>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  View Details
                </Button>
                <Button size="sm" variant="outline">
                  Contact
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t">
          <Button variant="outline" className="w-full">
            View All Upcoming ({upcomingRituals.length + 5} more)
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HGRitualsUpcoming;