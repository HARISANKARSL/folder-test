import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface MetricsCardProps {
  title: string;
  count: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: string;
  onClick?: () => void;
}

const MetricsCard: React.FC<MetricsCardProps> = React.memo(({ 
  title, 
  count, 
  subtitle, 
  icon, 
  trend, 
  onClick 
}) => {
  return (
    <Card className="p-4 hover:shadow-medium transition-all duration-200 cursor-pointer" onClick={onClick}>
      <div className="flex items-center justify-between mb-2">
        {icon && (
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
            {icon}
          </div>
        )}
        {trend && (
          <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded">
            {trend}
          </span>
        )}
      </div>
      
      <div className="space-y-1">
        <p className="text-sm text-muted-foreground">{title}</p>
        <h3 className="text-2xl font-bold text-foreground">{count}</h3>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>
    </Card>
  );
});

MetricsCard.displayName = 'MetricsCard';

export default MetricsCard;