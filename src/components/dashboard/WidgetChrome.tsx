import React from 'react';
import { Button } from '@/components/ui/button';
import { useDashboardLayout } from '@/portals/LayoutProvider';
import { GripVertical, EyeOff, Square, SquareDashedKanban, Grid3X3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ColumnSpan } from '@/types/DashboardLayout';

interface WidgetChromeProps {
  children: React.ReactNode;
  widgetKey: string;
  colSpan: ColumnSpan;
  showControls: boolean;
  isDragging?: boolean;
  dragHandleProps?: any;
}

export const WidgetChrome = ({ 
  children, 
  widgetKey, 
  colSpan, 
  showControls, 
  isDragging,
  dragHandleProps 
}: WidgetChromeProps) => {
  const { toggleWidgetVisibility, updateWidgetColSpan } = useDashboardLayout();

  const spanClasses = {
    1: 'lg:col-span-1',
    2: 'lg:col-span-2', 
    3: 'lg:col-span-3'
  };

  const spanIcons = {
    1: Square,
    2: SquareDashedKanban,
    3: Grid3X3
  };

  return (
    <div
      className={cn(
        'col-span-1 sm:col-span-1',
        spanClasses[colSpan],
        'relative group',
        isDragging && 'opacity-50 scale-95 rotate-2',
        'transition-all duration-200'
      )}
    >
      {showControls && (
        <div className="absolute -top-3 -right-3 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {/* Column span controls */}
          <div className="flex bg-background/95 backdrop-blur-sm border rounded-lg shadow-lg p-1">
            {[1, 2, 3].map((span) => {
              const Icon = spanIcons[span as ColumnSpan];
              return (
                <Button
                  key={span}
                  onClick={() => updateWidgetColSpan(widgetKey, span as ColumnSpan)}
                  variant={colSpan === span ? 'default' : 'ghost'}
                  size="sm"
                  className={cn(
                    "h-7 w-7 p-1 transition-all duration-200",
                    colSpan === span 
                      ? "bg-primary text-primary-foreground shadow-sm" 
                      : "hover:bg-muted"
                  )}
                  title={`${span} column${span > 1 ? 's' : ''}`}
                >
                  <Icon className="h-3 w-3" />
                </Button>
              );
            })}
          </div>
          
          {/* Hide button */}
          <Button
            onClick={() => toggleWidgetVisibility(widgetKey)}
            variant="outline"
            size="sm"
            className="h-7 w-7 p-1 bg-background/95 backdrop-blur-sm hover:bg-destructive hover:text-destructive-foreground transition-colors"
            title="Hide widget"
          >
            <EyeOff className="h-3 w-3" />
          </Button>
        </div>
      )}

      {showControls && (
        <div
          {...dragHandleProps}
          className="absolute -top-3 -left-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-grab active:cursor-grabbing"
        >
          <div className="bg-background/95 backdrop-blur-sm border rounded-lg shadow-lg p-1.5 hover:bg-[#468b78] transition-colors">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      )}

      <div className={cn(
        showControls && 'ring-2 ring-primary/30 ring-offset-2 ring-offset-background/50',
        'transition-all duration-200 hover:ring-primary/40',
        'relative overflow-hidden rounded-xl h-full'
      )}>
        <div className="h-full">
          {children}
        </div>
      </div>
    </div>
  );
};