import React from 'react';
import { cn } from '@/lib/utils';

interface ResponsiveGridProps {
  children: React.ReactNode;
  className?: string;
  cols?: {
    default?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    '2xl'?: number;
  };
  gap?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

export const ResponsiveGrid = ({ 
  children, 
  className, 
  cols = { default: 1, md: 12 },
  gap = 'md'
}: ResponsiveGridProps) => {
  const gapClasses = {
    none: 'gap-0',
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6',
    xl: 'gap-8'
  };

  const gridColsClasses = Object.entries(cols).map(([breakpoint, count]) => {
    if (breakpoint === 'default') {
      return `grid-cols-${count}`;
    }
    return `${breakpoint}:grid-cols-${count}`;
  }).join(' ');

  return (
    <div className={cn(
      'grid',
      gridColsClasses,
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  );
};

export default ResponsiveGrid;