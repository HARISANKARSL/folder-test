import React, { useEffect } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable';
import { LayoutProvider, useDashboardLayout } from '@/portals/LayoutProvider';
import DraggableWidget from './DraggableWidget';
import { getWidget } from '@/portals/registry';
import { serviceProviderConfig } from '@/portals/configs/hindu/service';
import { logUX } from '@/utils/spLayoutHelpers';

interface ServiceProviderCustomizableDashboardProps {
  className?: string;
}

const ServiceProviderDashboardContent: React.FC<ServiceProviderCustomizableDashboardProps> = ({ className }) => {
  const { layout, mode, reorderWidgets } = useDashboardLayout();

  useEffect(() => {
    logUX('sp_dashboard_render', { 
      widgetCount: layout.widgets.length,
      visibleWidgets: layout.widgets.filter(w => !w.hidden).length,
      mode 
    });
  }, [layout.widgets.length, mode]);
  
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const visibleWidgets = layout.widgets
    .filter(w => !w.hidden)
    .sort((a, b) => a.order - b.order);

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = visibleWidgets.findIndex(w => w.key === active.id);
      const newIndex = visibleWidgets.findIndex(w => w.key === over.id);
      
      const newOrder = arrayMove(visibleWidgets, oldIndex, newIndex);
      reorderWidgets(newOrder.map((widget, index) => ({ ...widget, order: index })));
      
      // Announce position change for screen readers
      const widgetTitle = active.id.replace(/([A-Z])/g, ' $1').trim();
      const announcement = `Moved ${widgetTitle} to position ${newIndex + 1} of ${visibleWidgets.length}`;
      
      // Create temporary announcement element
      const announcer = document.createElement('div');
      announcer.setAttribute('aria-live', 'polite');
      announcer.setAttribute('aria-atomic', 'true');
      announcer.className = 'sr-only';
      document.body.appendChild(announcer);
      
      setTimeout(() => {
        announcer.textContent = announcement;
        setTimeout(() => document.body.removeChild(announcer), 1000);
      }, 100);
      
      logUX('sp_widget_reorder', {
        widgetId: active.id,
        oldIndex,
        newIndex,
        newOrder: newOrder.map(w => w.key)
      });
    }
  };

  const getColSpanClass = (colSpan: number) => {
    switch (colSpan) {
      case 1: return 'lg:col-span-1';
      case 2: return 'lg:col-span-2';
      case 3: return 'lg:col-span-3';
      default: return 'lg:col-span-1';
    }
  };

  const sortableIds = visibleWidgets.map(w => w.key);

  return (
    <div className={className} role="main" aria-label="Service Provider Dashboard">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sortableIds}
          strategy={rectSortingStrategy}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6" role="region" aria-label="Dashboard Widgets">
            {visibleWidgets.map((widget, index) => {
              const widgetComponent = getWidget(widget.key);
              if (!widgetComponent) return null;

              const Component = widgetComponent.component;
              
              return (
                <div 
                  key={widget.key} 
                  className={getColSpanClass(widget.colSpan)}
                  role="article"
                  aria-label={`Widget: ${widget.key}`}
                >
                  <DraggableWidget
                    id={widget.key}
                    widgetKey={widget.key}
                    colSpan={widget.colSpan}
                    disabled={mode === 'view'}
                  >
                    <Component {...widgetComponent.defaultProps} />
                  </DraggableWidget>
                </div>
              );
            })}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};

const ServiceProviderCustomizableDashboard: React.FC<ServiceProviderCustomizableDashboardProps> = ({ className }) => {
  const defaultWidgetKeys = serviceProviderConfig.widgets.map(w => w.key);
  
  return (
    <LayoutProvider
      portal="service@hindu"
      userId="service-provider-1"
      defaultWidgets={defaultWidgetKeys}
    >
      <ServiceProviderDashboardContent className={className} />
    </LayoutProvider>
  );
};

export default ServiceProviderCustomizableDashboard;