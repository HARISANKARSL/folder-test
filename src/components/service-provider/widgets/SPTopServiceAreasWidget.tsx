import React from 'react';
import { MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { BentoBox } from '@/components/ui/BentoBox';

interface SPTopServiceAreasWidgetProps {
  className?: string;
}

const SPTopServiceAreasWidget: React.FC<SPTopServiceAreasWidgetProps> = ({ className }) => {
  const topServiceAreas = [
    { name: "Dashashwamedh Ghat", bookings: 8 },
    { name: "Manikarnika Ghat", bookings: 5 },
    { name: "Assi Ghat", bookings: 3 }
  ];

  return (
    <BentoBox
      title="Service Areas"
      icon={<MapPin className="h-5 w-5 text-accent" />}
      meta="This month"
      variant="solid"
      tone="neutral"
      density="compact"
      className={className}
    >
      <div className="space-y-2" role="list">
        {topServiceAreas.map((area, index) => (
          <div 
            key={index} 
            className="flex justify-between items-center p-2 bg-white/30 rounded-lg border border-white/20"
            role="listitem"
          >
            <span className="text-sm font-medium text-foreground truncate flex-1">{area.name}</span>
            <Badge variant="secondary" className="text-xs">
              {area.bookings} bookings
            </Badge>
          </div>
        ))}
      </div>
    </BentoBox>
  );
};

export default SPTopServiceAreasWidget;