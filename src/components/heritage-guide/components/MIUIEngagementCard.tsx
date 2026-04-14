import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface MIUIEngagementCardProps {
  level: 'High' | 'Medium' | 'Low';
  count: number;
  onClick: () => void;
  className?: string;
}

const MIUIEngagementCard: React.FC<MIUIEngagementCardProps> = ({
  level,
  count,
  onClick,
  className
}) => {
  const getLevelConfig = () => {
    switch (level) {
      case "High": 
        return {
          bgColor: "bg-success/10 border-success/30",
          textColor: "text-slate-800",
          iconColor: "text-success",
          icon: "🟢"
        };
      case "Medium": 
        return {
          bgColor: "bg-warning/10 border-warning/30", 
          textColor: "text-slate-800",
          iconColor: "text-warning",
          icon: "🟡"
        };
      case "Low": 
        return {
          bgColor: "bg-destructive/10 border-destructive/30",
          textColor: "text-slate-800", 
          iconColor: "text-destructive",
          icon: "🔴"
        };
      default: 
        return {
          bgColor: "bg-secondary/30 border-border",
          textColor: "text-slate-800",
          iconColor: "text-muted-foreground",
          icon: "⚪"
        };
    }
  };

  const config = getLevelConfig();

  return (
    <Card 
      className={cn(
        "cursor-pointer transition-all duration-300 hover:shadow-medium hover:scale-[1.02] active:scale-[0.98]",
        config.bgColor,
        "border rounded-xl",
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-4 text-center">
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-lg">{config.icon}</span>
            <div className={cn("text-2xl font-bold", config.textColor)}>
              {count}
            </div>
          </div>
          <div className={cn("text-sm font-medium", config.textColor)}>
            {level} Loyalty
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MIUIEngagementCard;