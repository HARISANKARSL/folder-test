import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Star, Calendar, Users, FileText } from 'lucide-react';

interface CompletedRitual {
  id: string;
  name: string;
  type: string;
  family: string;
  completedDate: string;
  duration: string;
  attendees: number;
  rating?: number;
  feedback?: string;
  photos: number;
  status: 'completed' | 'feedback-pending' | 'documentation-pending';
}

const HGRitualsCompleted: React.FC = () => {
  const completedRituals: CompletedRitual[] = [
    {
      id: '1',
      name: 'Janmashtami Celebration',
      type: 'Festival',
      family: 'Community Event',
      completedDate: 'Yesterday',
      duration: '6 hours',
      attendees: 150,
      rating: 5,
      feedback: 'Excellent arrangement and guidance',
      photos: 45,
      status: 'completed'
    },
    {
      id: '2',
      name: 'Upanayana Sanskar',
      type: 'Sacred Thread',
      family: 'Kumar Family',
      completedDate: '3 days ago',
      duration: '4 hours',
      attendees: 80,
      rating: 4,
      photos: 32,
      status: 'completed'
    },
    {
      id: '3',
      name: 'Navagraha Puja',
      type: 'Planetary Prayer',
      family: 'Sinha Family',
      completedDate: '1 week ago',
      duration: '3 hours',
      attendees: 25,
      photos: 18,
      status: 'feedback-pending'
    },
    {
      id: '4',
      name: 'Annaprasana',
      type: 'First Food',
      family: 'Mishra Family',
      completedDate: '2 weeks ago',
      duration: '2 hours',
      attendees: 30,
      rating: 5,
      photos: 28,
      status: 'documentation-pending'
    }
  ];

  const getStatusColor = (status: CompletedRitual['status']) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'feedback-pending':
        return 'secondary';
      case 'documentation-pending':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const renderStars = (rating?: number) => {
    if (!rating) return null;
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3 w-3 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          Completed Rituals
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {completedRituals.map((ritual) => (
            <div key={ritual.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-medium text-sm">{ritual.name}</h4>
                  <p className="text-xs text-muted-foreground">{ritual.type}</p>
                </div>
                <Badge variant={getStatusColor(ritual.status)} className="text-xs">
                  {ritual.status.replace('-', ' ')}
                </Badge>
              </div>

              <div className="space-y-2 text-xs text-muted-foreground mb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3 w-3" />
                  <span>Completed {ritual.completedDate} • {ritual.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-3 w-3" />
                  <span>{ritual.family} • {ritual.attendees} attendees</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="h-3 w-3" />
                  <span>{ritual.photos} photos captured</span>
                </div>
              </div>

              {ritual.rating && (
                <div className="flex items-center gap-2 mb-3">
                  {renderStars(ritual.rating)}
                  <span className="text-xs text-muted-foreground">
                    {ritual.rating}/5
                  </span>
                </div>
              )}

              {ritual.feedback && (
                <div className="bg-muted/50 rounded p-2 mb-3">
                  <p className="text-xs italic">"{ritual.feedback}"</p>
                </div>
              )}

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1">
                  View Report
                </Button>
                <Button size="sm" variant="outline">
                  Photos
                </Button>
                {ritual.status !== 'completed' && (
                  <Button size="sm" variant="outline">
                    Follow Up
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t">
          <Button variant="outline" className="w-full">
            View All Completed Rituals
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HGRitualsCompleted;