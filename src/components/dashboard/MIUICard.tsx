import React from 'react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { FEATURE_FLAGS } from '@/config/featureFlags';

interface MIUICardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'filled' | 'outlined' | 'glass';
  size?: 'compact' | 'default' | 'comfortable';
  interactive?: boolean;
  onClick?: () => void;
}

export const MIUICard = ({ 
  children, 
  className, 
  variant = 'default',
  size = 'default',
  interactive = false,
  onClick 
}: MIUICardProps) => {
  const variants = {
    default: "bg-card border border-border/60 [background-image:var(--gradient-saffron-bg)]",
    filled: "bg-secondary/30 border-0 shadow-soft [background-image:var(--gradient-saffron-bg)]",
    outlined: "bg-transparent border-2 border-border [background-image:var(--gradient-saffron-bg)]",
    glass: FEATURE_FLAGS.USE_LIQUID_GLASS ? "glass-surface glass-card [background-image:var(--gradient-saffron-bg)]" : "bg-card border border-border/60 [background-image:var(--gradient-saffron-bg)]"
  };

  const sizes = {
    compact: "p-3 rounded-lg",
    default: "p-4 rounded-xl", 
    comfortable: "p-6 rounded-xl"
  };

  const interactiveStyles = interactive ? 
    "cursor-pointer hover:shadow-medium transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]" : 
    "";

  return (
    <Card 
      variant={variant === 'glass' && FEATURE_FLAGS.USE_LIQUID_GLASS ? 'glass' : 'solid'}
      className={cn(
        "w-full overflow-hidden relative ",
        // variants[variant],
        sizes[size],
        interactiveStyles,
        className
      )}
      onClick={onClick}
    >
      {children}
    </Card>
  );
};

// MIUI-inspired content sections
export const MIUICardHeader = ({ 
  children, 
  className 
}: { 
  children: React.ReactNode; 
  className?: string; 
}) => (
  <div className={cn("flex items-center gap-3 mb-4", className)}>
    {children}
  </div>
);

export const MIUICardContent = ({ 
  children, 
  className 
}: { 
  children: React.ReactNode; 
  className?: string; 
}) => (
  <div className={cn("flex-1 space-y-3", className)}>
    {children}
  </div>
);

export const MIUICardActions = ({ 
  children, 
  className 
}: { 
  children: React.ReactNode; 
  className?: string; 
}) => (
  <div className={cn("flex flex-col sm:flex-row gap-2 mt-4", className)}>
    {children}
  </div>
);

// Icon container with MIUI styling
export const MIUIIconContainer = ({ 
  children, 
  variant = 'primary' 
}: { 
  children: React.ReactNode; 
  variant?: 'primary' | 'accent' | 'success' | 'warning';
}) => {
  const variants = {
    primary: "bg-primary/10 text-primary",
    accent: "bg-[#468b78]/10 text-accent", 
    success: "bg-success/10 text-success-foreground",
    warning: "bg-warning/10 text-warning-foreground"
  };

  return (
    <div className={cn(
      "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
      variants[variant]
    )}>
      {children}
    </div>
  );
};

export default MIUICard;