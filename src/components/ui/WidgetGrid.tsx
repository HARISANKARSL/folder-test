import React from 'react';
import { cn } from '@/lib/utils';

interface WidgetGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: {
    default?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: 'sm' | 'md' | 'lg';
}

const gapClasses = {
  sm: 'gap-3',
  md: 'gap-4 sm:gap-6',
  lg: 'gap-6 sm:gap-8'
};

export const WidgetGrid = ({ 
  children, 
  className, 
  cols = { default: 1, md: 2, lg: 3 },
  gap = 'md'
}: WidgetGridProps) => {
  const gridColsClasses = Object.entries(cols).map(([breakpoint, count]) => {
    if (breakpoint === 'default') {
      return `grid-cols-${count}`;
    }
    return `${breakpoint}:grid-cols-${count}`;
  }).join(' ');

  return (
    <div className={cn(
      'grid w-full',
      gridColsClasses,
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  );
};

export default WidgetGrid;