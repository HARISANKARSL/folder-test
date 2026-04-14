import React from 'react';
import { cn } from '@/lib/utils';
import { FEATURE_FLAGS } from '@/config/featureFlags';
import { Card } from '@/components/ui/card';

interface GlassHeroSectionProps {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  className?: string;
  variant?: 'solid' | 'glass';
}

export const GlassHeroSection = ({ 
  title, 
  subtitle, 
  children, 
  className,
  variant = 'solid'
}: GlassHeroSectionProps) => {
  const shouldUseGlass = FEATURE_FLAGS.USE_LIQUID_GLASS && variant === 'glass';
  
  return (
    <Card 
      variant={shouldUseGlass ? 'glass' : 'solid'}
      className={cn(
        "relative overflow-hidden",
        shouldUseGlass ? "glass-surface glass-panel backdrop-blur-lg" : "bg-gradient-hero",
        className
      )}
    >
      <div className="relative z-10 p-6 sm:p-8">
        <div className="max-w-4xl">
          <h1 className={cn(
            "text-3xl sm:text-4xl lg:text-5xl font-bold mb-4",
            shouldUseGlass ? "text-foreground" : "text-white"
          )}>
            {title}
          </h1>
          {subtitle && (
            <p className={cn(
              "text-lg sm:text-xl mb-6",
              shouldUseGlass ? "text-muted-foreground" : "text-white/90"
            )}>
              {subtitle}
            </p>
          )}
          {children}
        </div>
      </div>
      
      {/* Background decoration for glass variant */}
      {shouldUseGlass && (
        <div className="absolute inset-0 bg-gradient-hero opacity-20 -z-10" />
      )}
    </Card>
  );
};

export default GlassHeroSection;