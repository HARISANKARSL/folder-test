import React from 'react';
import { TrendingUp, Star } from 'lucide-react';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUIIconContainer } from '@/components/dashboard/MIUICard';

interface SPPerformanceStatsWidgetProps {
  className?: string;
}

const SPPerformanceStatsWidget: React.FC<SPPerformanceStatsWidgetProps> = ({ className }) => {
  const stats = [
    { label: "Total Bookings", value: "18" },
    { label: "Completed Services", value: "15" },
    { label: "Customer Satisfaction", value: "4.8", icon: true },
    { label: "Repeat Customers", value: "7" }
  ];

  return (
    <div className={className}>
      <MIUICard variant="filled">
        <MIUICardHeader>
          <MIUIIconContainer variant="success">
            <TrendingUp className="h-4 w-4" />
          </MIUIIconContainer>
          <div>
            <h3 className="text-base font-semibold">This Month</h3>
          </div>
        </MIUICardHeader>
        <MIUICardContent>
          <div className="space-y-3">
            {stats.map((stat, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                <span className="font-semibold flex items-center gap-1">
                  {stat.icon && <Star className="h-4 w-4 fill-current text-warning-foreground" />}
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </MIUICardContent>
      </MIUICard>
    </div>
  );
};

export default SPPerformanceStatsWidget;