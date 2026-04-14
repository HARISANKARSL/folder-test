import React from 'react';
import { Button } from '@/components/ui/button';
import { BentoBox } from '@/components/ui/BentoBox';
import {
  PlusCircle,
  BookOpen,
  Calendar,
  Users,
  MessageSquare,
  FileText,
  Search,
  Bell,
  Zap,
  Plus
} from 'lucide-react';
import { PermissionGate } from '@/components/common/PermissionGate';
import { FEATURES } from '@/config/permissionConfig';

const HGQuickActionsWidget: React.FC = () => {
  const quickActions = [
    {
      title: 'New Story',
      description: 'Document a new family story',
      icon: BookOpen,
      action: () => console.log('New story'),
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      title: 'Schedule Event',
      description: 'Create a new ceremony or consultation',
      icon: Calendar,
      action: () => console.log('Schedule event'),
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      title: 'Community Forum',
      description: 'Join heritage discussions',
      icon: MessageSquare,
      action: () => console.log('Community forum'),
      color: 'bg-purple-500 hover:bg-purple-600'
    },
    {
      title: 'Research Request',
      description: 'Submit a heritage research query',
      icon: Search,
      action: () => console.log('Research request'),
      color: 'bg-orange-500 hover:bg-orange-600'
    }
  ];

  const recentActions = [
    {
      title: 'View Pending Consultations',
      description: '3 new consultation requests',
      icon: Users,
      badge: '3'
    },
    {
      title: 'Review Story Submissions',
      description: '7 stories awaiting verification',
      icon: FileText,
      badge: '7'
    },
    {
      title: 'Check Notifications',
      description: '12 unread notifications',
      icon: Bell,
      badge: '12'
    }
  ];

  return (
    <BentoBox
      title="Quick Actions"
      icon={<Zap className="h-5 w-5 text-accent" />}
      variant="glass"
      tone="primaryAccent"
      density="comfortable"
    >
      <div className="space-y-4" role="list">
        <PermissionGate featureCode={FEATURES.HERITAGE_GUIDE} action="create">
          <Button variant="outline" className="w-full justify-start" role="listitem">
            <Plus className="h-4 w-4 mr-2" />
            Add Family Record
          </Button>
        </PermissionGate>
        <Button variant="ghost" className="w-full justify-start" role="listitem">
          <Search className="h-4 w-4 mr-2" />
          Search Trees
        </Button>
        <Button variant="ghost" className="w-full justify-start" role="listitem">
          <FileText className="h-4 w-4 mr-2" />
          Review Stories
        </Button>
        <PermissionGate featureCode={FEATURES.RITUAL_BOOKING} action="create">
          <Button variant="ghost" className="w-full justify-start" role="listitem">
            <Calendar className="h-4 w-4 mr-2" />
            Schedule Ritual
          </Button>
        </PermissionGate>
      </div>
    </BentoBox>
  );
};

export default HGQuickActionsWidget;