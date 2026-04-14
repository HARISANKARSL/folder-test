import React from 'react';
import { Activity } from 'lucide-react';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import type { SPActivity } from '@/types/service';

interface SPRecentActivityWidgetProps {
  className?: string;
}

const SPRecentActivityWidget: React.FC<SPRecentActivityWidgetProps> = ({ className }) => {
  const recentActivities: SPActivity[] = [
    {
      action: "New booking for Ghat Stay Package by Suresh Kumar",
      time: "2 hours ago",
      type: "booking"
    },
    {
      action: "Received 5-star rating for Food Service",
      time: "4 hours ago",
      type: "rating"
    },
    {
      action: "Service 'River Boat Ride' approved by admin",
      time: "1 day ago",
      type: "approval"
    },
    {
      action: "Payment received for completed service",
      time: "2 days ago",
      type: "payment"
    }
  ];

  const getActivityIcon = (type: SPActivity['type']) => {
    switch (type) {
      case 'booking':
        return 'primary';
      case 'rating':
        return 'success';
      case 'approval':
        return 'warning';
      case 'payment':
        return 'accent';
      default:
        return 'primary';
    }
  };

  return (
    <div className={className}>
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer variant="accent">
            <Activity className="h-5 w-5" />
          </MIUIIconContainer>
          <div>
            <h3 className="text-lg font-semibold">Recent Activity</h3>
            <p className="text-sm text-muted-foreground">Latest updates and notifications</p>
          </div>
        </MIUICardHeader>
        <MIUICardContent>
          <div className="space-y-3">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-start gap-3">
                <MIUIIconContainer variant={getActivityIcon(activity.type)}>
                  <div className="w-2 h-2 bg-current rounded-full"></div>
                </MIUIIconContainer>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{activity.action}</p>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </MIUICardContent>
      </MIUICard>
    </div>
  );
};

export default SPRecentActivityWidget;