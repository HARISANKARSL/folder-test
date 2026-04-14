import React, { useState, useEffect, useMemo } from 'react';
import { TreePine, Sparkles, Church, Archive, Heart, Users, BookOpen, Bell } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';


import CustomizeDashboardModal, { WidgetConfig } from './CustomizeDashboardModal';
import { usePortal } from '@/portals/PortalProvider';
import { getWidget } from '@/portals/registry';
import DraggableWidget from './DraggableWidget';

const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'family-tree', name: 'Family Tree', icon: TreePine, isVisible: true },
  { id: 'recent-rituals', name: 'Recent Rituals', icon: Sparkles, isVisible: true },
  { id: 'next-ritual', name: 'Next Ritual', icon: Church, isVisible: true },
  { id: 'family-vault', name: 'Family Vault', icon: Archive, isVisible: true },
  { id: 'faith-tracker', name: 'Faith Tracker', icon: Heart, isVisible: true },
  { id: 'community', name: 'Community', icon: Users, isVisible: true },
  { id: 'learning', name: 'Learning', icon: BookOpen, isVisible: true },
  { id: 'alerts', name: 'Alerts', icon: Bell, isVisible: true },
];

const WidgetContainer = () => {
  const [widgets, setWidgets] = useState<WidgetConfig[]>(DEFAULT_WIDGETS);
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load saved layout from localStorage (with optional seeding from portal config on first load)
  const { enabled, getDashboardDefaults } = usePortal();

  useEffect(() => {
    const savedLayout = localStorage.getItem('dashboard-layout');
    if (savedLayout) {
      try {
        const parsedLayout = JSON.parse(savedLayout);
        setWidgets(parsedLayout);
        return;
      } catch (error) {
        console.error('Failed to parse saved layout:', error);
      }
    }
    if (enabled) {
      const seeded = getDashboardDefaults();
      setWidgets(seeded);
      localStorage.setItem('dashboard-layout', JSON.stringify(seeded));
    }
  }, [enabled, getDashboardDefaults]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setWidgets((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over?.id);

        const newOrder = arrayMove(items, oldIndex, newIndex);
        // Save to localStorage
        localStorage.setItem('dashboard-layout', JSON.stringify(newOrder));
        return newOrder;
      });
    }
  };

  const handleToggleVisibility = (widgetId: string) => {
    const updatedWidgets = widgets.map(widget =>
      widget.id === widgetId 
        ? { ...widget, isVisible: !widget.isVisible }
        : widget
    );
    setWidgets(updatedWidgets);
    localStorage.setItem('dashboard-layout', JSON.stringify(updatedWidgets));
  };

  const handleUpdateWidgets = (updatedWidgets: WidgetConfig[]) => {
    setWidgets(updatedWidgets);
  };

  const handleResetLayout = () => {
    setWidgets(enabled ? getDashboardDefaults() : DEFAULT_WIDGETS);
  };

  const renderWidget = (widgetId: string) => {
    const widget = getWidget(widgetId);
    if (!widget) return null;
    const Comp = widget.component;
    return <Comp {...widget.defaultProps} />;
  };


  const getWidgetClassName = (widgetId: string) => {
    switch (widgetId) {
      case 'family-tree':
        return 'lg:col-span-2';
      case 'community':
        return 'lg:col-span-2';
      case 'alerts':
        return 'lg:col-span-3';
      default:
        return '';
    }
  };


  return (
    <div className="space-y-6">
      {/* Dashboard Controls */}
     <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-primary">Your Dashboard</h2>
        <CustomizeDashboardModal
          widgets={widgets}
          onUpdateWidgets={handleUpdateWidgets}
          onResetLayout={handleResetLayout}
        />
      </div>


      {/* Draggable Widget Grid */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={widgets.map(w => w.id)} strategy={rectSortingStrategy}>
          <div >
            {widgets.map((widget) => (
              <DraggableWidget
                key={widget.id}
                id={widget.id}
                isVisible={widget.isVisible}
                onToggleVisibility={handleToggleVisibility}
                className={getWidgetClassName(widget.id)}
              >
                {renderWidget(widget.id)}
              </DraggableWidget>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};

export default WidgetContainer;