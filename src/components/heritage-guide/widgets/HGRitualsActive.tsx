import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Play, MapPin, Users, Clock } from 'lucide-react';

interface ActiveRitual {
  id: string;
  name: string;
  type: string;
  family: string;
  location: string;
  startTime: string;
  estimatedDuration: string;
  progress: number;
  currentPhase: string;
  attendees: number;
  status: 'in-progress' | 'break' | 'delayed';
}

const HGRitualsActive: React.FC = () => {
  const activeRituals: ActiveRitual[] = [
    {
      id: '1',
      name: 'Griha Pravesh',
      type: 'House Blessing',
      family: 'Sharma Family',
      location: 'Sector 15, Noida',
      startTime: '2 hours ago',
      estimatedDuration: '4 hours',
      progress: 60,
      currentPhase: 'Kalash Sthapana',
      attendees: 25,
      status: 'in-progress'
    },
    {
      id: '2',
      name: 'Havan Ceremony',
      type: 'Fire Ritual',
      family: 'Gupta Family',
      location: 'Karol Bagh, Delhi',
      startTime: '1 hour ago',
      estimatedDuration: '3 hours',
      progress: 30,
      currentPhase: 'Sankalp',
      attendees: 35,
      status: 'in-progress'
    },
    {
      id: '3',
      name: 'Pooja Ceremony',
      type: 'Prayer Ritual',
      family: 'Verma Family',
      location: 'Dwarka, Delhi',
      startTime: '30 minutes ago',
      estimatedDuration: '2 hours',
      progress: 15,
      currentPhase: 'Preparation',
      attendees: 20,
      status: 'delayed'
    }
  ];

  const getStatusColor = (status: ActiveRitual['status']) => {
    switch (status) {
      case 'in-progress':
        return 'default';
      case 'break':
        return 'secondary';
      case 'delayed':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Play className="h-5 w-5" />
          Active Rituals
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activeRituals.map((ritual) => (
            <div key={ritual.id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-medium text-sm">{ritual.name}</h4>
                  <p className="text-xs text-muted-foreground">{ritual.type}</p>
                </div>
                <Badge variant={getStatusColor(ritual.status)} className="text-xs">
                  {ritual.status}
                </Badge>
              </div>

              <div className="space-y-2 text-xs text-muted-foreground mb-3">
                <div className="flex items-center gap-2">
                  <Clock className="h-3 w-3" />
                  <span>Started {ritual.startTime} • Est. {ritual.estimatedDuration}</span>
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

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">Current Phase: {ritual.currentPhase}</span>
                  <span>{ritual.progress}%</span>
                </div>
                <Progress value={ritual.progress} className="h-2" />
              </div>

              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  Monitor
                </Button>
                <Button size="sm" variant="outline">
                  Call
                </Button>
                <Button size="sm" variant="outline">
                  Notes
                </Button>
              </div>
            </div>
          ))}
        </div>

        {activeRituals.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Play className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No active rituals at the moment</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default HGRitualsActive;