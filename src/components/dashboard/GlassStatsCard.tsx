import React from 'react';
import { cn } from '@/lib/utils';
import { FEATURE_FLAGS } from '@/config/featureFlags';
import { MIUICard, MIUICardContent, MIUIIconContainer } from './MIUICard';
import { LucideIcon } from 'lucide-react';

interface GlassStatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: {
    value: string;
    type: 'increase' | 'decrease' | 'neutral';
  };
  variant?: 'solid' | 'glass';
  className?: string;
}

export const GlassStatsCard = ({ 
  title, 
  value, 
  icon: Icon, 
  change,
  variant = 'solid',
  className 
}: GlassStatsCardProps) => {
  const shouldUseGlass = FEATURE_FLAGS.USE_LIQUID_GLASS && variant === 'glass';
  
  return (
    <MIUICard 
      variant={shouldUseGlass ? 'glass' : 'default'}
      className={cn(
        "transition-all duration-300 hover:scale-[1.02]",
        className
      )}
    >
      <MIUICardContent>
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="flex items-baseline space-x-2">
              <p className="text-2xl font-bold text-foreground">{value}</p>
              {change && (
                <span className={cn(
                  "text-xs font-medium",
                  change.type === 'increase' && "text-success-foreground",
                  change.type === 'decrease' && "text-destructive",
                  change.type === 'neutral' && "text-muted-foreground"
                )}>
                  {change.value}
                </span>
              )}
            </div>
          </div>
          
          <MIUIIconContainer variant="primary">
            <Icon className="w-5 h-5" />
          </MIUIIconContainer>
        </div>
      </MIUICardContent>
    </MIUICard>
  );
};

export default GlassStatsCard;