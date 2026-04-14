import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Activity, MessageCircle, BookOpen, Calendar, Users } from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'consultation' | 'story' | 'event' | 'community';
  title: string;
  description: string;
  time: string;
  user?: {
    name: string;
    avatar?: string;
    initials: string;
  };
  status?: 'new' | 'pending' | 'completed';
}

const HGRecentActivityWidget: React.FC = () => {
  const activities: ActivityItem[] = [
    {
      id: '1',
      type: 'consultation',
      title: 'Heritage Consultation',
      description: 'Rajesh Kumar requested guidance on family traditions',
      time: '2 hours ago',
      user: {
        name: 'Rajesh Kumar',
        initials: 'RK'
      },
      status: 'new'
    },
    {
      id: '2',
      type: 'story',
      title: 'Story Verification',
      description: 'New family story submitted for documentation',
      time: '4 hours ago',
      user: {
        name: 'Priya Sharma',
        initials: 'PS'
      },
      status: 'pending'
    },
    {
      id: '3',
      type: 'event',
      title: 'Upcoming Ceremony',
      description: 'Griha Pravesh ceremony scheduled for tomorrow',
      time: '6 hours ago',
      status: 'completed'
    },
    {
      id: '4',
      type: 'community',
      title: 'Community Discussion',
      description: 'New thread about regional customs',
      time: '1 day ago',
      user: {
        name: 'Amit Verma',
        initials: 'AV'
      },
      status: 'new'
    }
  ];

  const getIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'consultation':
        return MessageCircle;
      case 'story':
        return BookOpen;
      case 'event':
        return Calendar;
      case 'community':
        return Users;
      default:
        return Activity;
    }
  };

  const getStatusColor = (status?: ActivityItem['status']) => {
    switch (status) {
      case 'new':
        return 'destructive';
      case 'pending':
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
          <Activity className="h-5 w-5" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => {
            const Icon = getIcon(activity.type);
            return (
              <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                <Icon className="h-4 w-4 mt-1 text-muted-foreground" />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{activity.title}</span>
                    {activity.status && (
                      <Badge variant={getStatusColor(activity.status)} className="text-xs">
                        {activity.status}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {activity.user && (
                      <>
                        <Avatar className="h-4 w-4">
                          <AvatarImage src={activity.user.avatar} />
                          <AvatarFallback className="text-xs">{activity.user.initials}</AvatarFallback>
                        </Avatar>
                        <span>{activity.user.name}</span>
                        <span>•</span>
                      </>
                    )}
                    <span>{activity.time}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default HGRecentActivityWidget;