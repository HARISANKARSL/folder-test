import React from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUIIconContainer } from '@/components/dashboard/MIUICard';

interface SPFestivalAlertWidgetProps {
  className?: string;
}

const SPFestivalAlertWidget: React.FC<SPFestivalAlertWidgetProps> = ({ className }) => {
  return (
    <div className={className}>
      <MIUICard variant="outlined" className="border-warning/30 bg-warning/5">
        <MIUICardHeader>
          <MIUIIconContainer variant="warning">
            <Bell className="h-4 w-4" />
          </MIUIIconContainer>
          <div>
            <h3 className="text-base font-semibold">Festival Alert</h3>
          </div>
        </MIUICardHeader>
        <MIUICardContent>
          <p className="text-sm text-muted-foreground mb-3">
            Pitru Paksha starts in 12 days. Bookings expected to increase significantly.
          </p>
          <Button size="sm" className="w-full">
            Add Special Offers
          </Button>
        </MIUICardContent>
      </MIUICard>
    </div>
  );
};

export default SPFestivalAlertWidget;