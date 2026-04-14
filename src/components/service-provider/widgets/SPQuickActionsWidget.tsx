import React from 'react';
import { Plus, TrendingUp, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BentoBox } from '@/components/ui/BentoBox';

interface SPQuickActionsWidgetProps {
  className?: string;
}

const SPQuickActionsWidget: React.FC<SPQuickActionsWidgetProps> = ({ className }) => {
  return (
    <BentoBox
      title="Quick Actions"
      icon={<Plus className="h-5 w-5 text-accent" />}
      variant="glass"
      tone="primaryAccent"
      density="comfortable"
      className={className}
    >
      <div className="space-y-3" role="list">
        <Button variant="outline" className="w-full justify-start" role="listitem">
          <Plus className="h-4 w-4 mr-2" />
          Request New Service
        </Button>
        <Button variant="ghost" className="w-full justify-start" role="listitem">
          <TrendingUp className="h-4 w-4 mr-2" />
          View Analytics
        </Button>
        <Button variant="ghost" className="w-full justify-start" role="listitem">
          <Bell className="h-4 w-4 mr-2" />
          Manage Notifications
        </Button>
      </div>
    </BentoBox>
  );
};

export default SPQuickActionsWidget;