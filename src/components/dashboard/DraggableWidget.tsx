import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { EyeOff, GripVertical, RectangleHorizontal, Columns2, Columns3 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DraggableWidgetProps {
  id: string;
  isVisible?: boolean;
  children: React.ReactNode;
  onToggleVisibility?: (id: string) => void;
  className?: string;
  widgetKey?: string;
  colSpan?: number;
  disabled?: boolean;
  isEditMode?: boolean;
  onUpdateColSpan?: (id: string, span: number) => void;
  customSettings?: {
    theme?: string;
    size?: 'small' | 'medium' | 'large' | 'full-width';
  };
}

const DraggableWidget = ({
  id,
  isVisible = true,
  children,
  onToggleVisibility,
  className,
  customSettings,
  isEditMode = false,
  colSpan = 1,
  onUpdateColSpan
}: DraggableWidgetProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'transform 250ms ease-in-out',
    ...(isDragging && {
      scale: '1.02',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      zIndex: 999,
    }),
  };

  const getColSpanClasses = () => {
    if (colSpan === 1) return 'col-span-1';                                    // Small - 1 column on all screens
    if (colSpan === 2) return 'col-span-1 md:col-span-2';                     // Medium - 1 col mobile, 2 cols tablet+
    if (colSpan === 3) return 'col-span-1 md:col-span-2 lg:col-span-3';       // Large - 1 col mobile, 2 cols tablet, 3 cols desktop
    return 'col-span-1';  // Default fallback
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative group transition-all duration-300 ease-in-out",
        isDragging && "opacity-70 ring-4 ring-accent/50 z-50 cursor-grabbing",
        !isVisible && "widget-hidden",
        isEditMode && "ring-2 ring-primary/20 rounded-3xl hover:ring-accent/30",
        getColSpanClasses(),
        className
      )}
      {...attributes}
      data-colspan={colSpan}
    >
      {isEditMode && (
        <>
          <div
            key="drag-handle"
            {...listeners}
            className="absolute top-3 left-3 cursor-grab active:cursor-grabbing z-20
                     bg-white/95 backdrop-blur-sm p-2 rounded-lg shadow-lg
                     hover:bg-white hover:scale-105 transition-all hover:shadow-xl border border-gray-200
                     opacity-0 group-hover:opacity-100"
          >
            <GripVertical className="h-5 w-5 text-gray-700" />
          </div>

          <div
            key="layout-controls"
            className="absolute top-3 right-3 flex items-center gap-1 z-20
                       opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              key="layout-1-col"
              onClick={() => onUpdateColSpan?.(id, 1)}
              className={cn(
                "p-2 rounded-lg bg-white/95 backdrop-blur-sm shadow-lg transition-all border hover:shadow-xl",
                colSpan === 1
                  ? "bg-accent text-white ring-2 ring-accent border-accent"
                  : "hover:bg-white border-gray-200"
              )}
              title="Small - 1 column on all screens"
            >
              <RectangleHorizontal className="h-4 w-4" />
            </button>

            <button
              key="layout-2-col"
              onClick={() => onUpdateColSpan?.(id, 2)}
              className={cn(
                "p-2 rounded-lg bg-white/95 backdrop-blur-sm shadow-lg transition-all border hover:shadow-xl",
                colSpan === 2
                  ? "bg-accent text-white ring-2 ring-accent border-accent"
                  : "hover:bg-white border-gray-200"
              )}
              title="Medium - 2 columns on tablet+"
            >
              <Columns2 className="h-4 w-4" />
            </button>

            <button
              key="layout-3-col"
              onClick={() => onUpdateColSpan?.(id, 3)}
              className={cn(
                "p-2 rounded-lg bg-white/95 backdrop-blur-sm shadow-lg transition-all border hover:shadow-xl",
                colSpan === 3
                  ? "bg-accent text-white ring-2 ring-accent border-accent"
                  : "hover:bg-white border-gray-200"
              )}
              title="Large - Full width (3 columns on desktop)"
            >
              <Columns3 className="h-4 w-4" />
            </button>

            <button
              key="hide-widget"
              onClick={() => onToggleVisibility?.(id)}
              className="p-2 rounded-lg bg-white/95 backdrop-blur-sm shadow-lg border border-gray-200
                       hover:bg-white transition-all hover:shadow-xl"
              title="Hide widget"
            >
              <EyeOff className="h-4 w-4 text-gray-700" />
            </button>
          </div>
        </>
      )}

      <div className={cn(
        "relative rounded-3xl overflow-hidden",
        !isVisible && "pointer-events-none"
      )}>
        {children}
      </div>
    </div>
  );
};

export default DraggableWidget;