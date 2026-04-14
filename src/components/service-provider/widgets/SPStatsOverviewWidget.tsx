import React from 'react';
import { Calendar, IndianRupee, Users, Star } from 'lucide-react';
import { MIUICard, MIUICardContent, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import ResponsiveGrid from '@/components/ui/ResponsiveGrid';
import type { SPStat } from '@/types/service';

interface SPStatsOverviewWidgetProps {
  className?: string;
}

const SPStatsOverviewWidget: React.FC<SPStatsOverviewWidgetProps> = ({ className }) => {
  const stats: SPStat[] = [
    {
      title: "Bookings Today",
      value: "3",
      subtitle: "+1 from yesterday",
      icon: Calendar,
      variant: 'primary'
    },
    {
      title: "Monthly Earnings",
      value: "₹28,450",
      subtitle: "+12% from last month",
      icon: IndianRupee,
      variant: 'success'
    },
    {
      title: "Active Services",
      value: "7",
      subtitle: "2 pending approval",
      icon: Users,
      variant: 'accent'
    },
    {
      title: "Avg Rating",
      value: "4.8",
      subtitle: "Based on 42 reviews",
      icon: Star,
      variant: 'warning'
    }
  ];

  return (
    <div className={className}>
      <ResponsiveGrid cols={{ default: 1, sm: 2, lg: 4 }} gap="md">
        {stats.map((stat, index) => (
          <MIUICard key={index} variant="filled" interactive>
            <MIUICardContent>
              <div className="flex items-center gap-4">
                <MIUIIconContainer variant={stat.variant}>
                  <stat.icon className="h-6 w-6" />
                </MIUIIconContainer>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-success-foreground">{stat.subtitle}</p>
                </div>
              </div>
            </MIUICardContent>
          </MIUICard>
        ))}
      </ResponsiveGrid>
    </div>
  );
};

export default SPStatsOverviewWidget;