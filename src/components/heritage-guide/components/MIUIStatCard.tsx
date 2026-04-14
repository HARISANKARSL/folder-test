import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface MIUIStatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: string;
  onClick?: () => void;
  cardType?: 'default' | 'yajman' | 'bahi' | 'festival';
  className?: string;
}

const MIUIStatCard: React.FC<MIUIStatCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  onClick,
  cardType = 'default',
  className
}) => {
  // const getIcon = () => {
  //   switch (title) {
  //     case "Rituals Today": return "⏰";
  //     case "New Bookings": return "📖";
  //     case "This Month": return "🧘";
  //     case "Earnings": return "💰";
  //     default: return "📊";
  //   }
  // };

  const getCardVariant = () => {
    switch (cardType) {
      case 'yajman': return 'filled';
      case 'bahi': return 'filled';  
      case 'festival': return 'filled';
      default: return 'filled';
    }
  };

  return (
    <Card 
      className={cn(
        "relative  cursor-pointer transition-all ",
        "bg-card rounded-xl p-4",
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-0">
        <div className="flex items-center gap-3 mb-3">
          {/* <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-lg">{getIcon()}</span>
          </div> */}
          <h3 className="text-sm font-medium text-muted-foreground truncate flex-1">{title}</h3>
        </div>
        
        <div className="space-y-2">
          <div className="text-xl lg:text-2xl font-bold text-foreground break-words">{value}</div>
          
          {subtitle && (
            <div className="text-xs text-muted-foreground truncate">{subtitle}</div>
          )}
          
          {trend && (
            <span className="inline-block text-xs bg-success/20 text-success-foreground px-2 py-1 rounded-full">
              {trend}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default MIUIStatCard;