import React, { createContext, useContext, useState, useCallback } from 'react';
import { DashboardLayoutPref, WidgetPref } from '@/types/DashboardLayout';

interface LayoutContextType {
  mode: 'view' | 'customize';
  setMode: (mode: 'view' | 'customize') => void;
  layout: DashboardLayoutPref;
  setLayout: (layout: DashboardLayoutPref) => void;
  save: () => void;
  reset: () => void;
  reorderWidgets: (widgets: WidgetPref[]) => void;
  toggleWidgetVisibility: (widgetKey: string) => void;
  updateWidgetColSpan: (widgetKey: string, colSpan: 1 | 2 | 3) => void;
}

const DashboardLayoutContext = createContext<LayoutContextType | null>(null);

interface LayoutProviderProps {
  children: React.ReactNode;
  portal: string;
  userId: string;
  defaultWidgets: string[];
}

const getDefaultLayout = (portal: string, userId: string, defaultWidgets: string[]): DashboardLayoutPref => ({
  portal,
  userId,
  version: 1,
  widgets: defaultWidgets.map((key, index) => ({
    key,
    order: index,
    hidden: false,
    colSpan: 1
  }))
});

const loadFromStorage = (userId: string, portal: string): DashboardLayoutPref | null => {
  try {
    const key = `pvj:layout:${userId}:${portal}`;
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const saveToStorage = (layout: DashboardLayoutPref) => {
  try {
    const key = `pvj:layout:${layout.userId}:${layout.portal}`;
    localStorage.setItem(key, JSON.stringify(layout));
  } catch (error) {
    console.error('Failed to save layout:', error);
  }
};

const reconcileWithDefaults = (
  saved: DashboardLayoutPref | null, 
  defaultLayout: DashboardLayoutPref
): DashboardLayoutPref => {
  if (!saved) return defaultLayout;

  const savedMap = new Map(saved.widgets.map(w => [w.key, w]));
  const merged: WidgetPref[] = [];

  // Keep default widgets in default order, applying saved preferences
  for (const defaultWidget of defaultLayout.widgets) {
    const savedWidget = savedMap.get(defaultWidget.key);
    merged.push({
      ...defaultWidget,
      ...(savedWidget || {}),
      order: merged.length
    });
    savedMap.delete(defaultWidget.key);
  }

  return { ...defaultLayout, widgets: merged };
};

export function LayoutProvider({ children, portal, userId, defaultWidgets }: LayoutProviderProps) {
  const defaultLayout = getDefaultLayout(portal, userId, defaultWidgets);
  
  const [mode, setMode] = useState<'view' | 'customize'>('view');
  const [layout, setLayoutState] = useState<DashboardLayoutPref>(() => {
    const saved = loadFromStorage(userId, portal);
    return reconcileWithDefaults(saved, defaultLayout);
  });

  const setLayout = useCallback((newLayout: DashboardLayoutPref) => {
    setLayoutState(newLayout);
  }, []);

  const save = useCallback(() => {
    saveToStorage(layout);
    setMode('view');
  }, [layout]);

  const reset = useCallback(() => {
    setLayoutState(defaultLayout);
  }, [defaultLayout]);

  const reorderWidgets = useCallback((widgets: WidgetPref[]) => {
    const reorderedWidgets = widgets.map((widget, index) => ({
      ...widget,
      order: index
    }));
    
    setLayoutState(prev => ({
      ...prev,
      widgets: reorderedWidgets
    }));
  }, []);

  const toggleWidgetVisibility = useCallback((widgetKey: string) => {
    setLayoutState(prev => ({
      ...prev,
      widgets: prev.widgets.map(widget =>
        widget.key === widgetKey
          ? { ...widget, hidden: !widget.hidden }
          : widget
      )
    }));
  }, []);

  const updateWidgetColSpan = useCallback((widgetKey: string, colSpan: 1 | 2 | 3) => {
    setLayoutState(prev => ({
      ...prev,
      widgets: prev.widgets.map(widget =>
        widget.key === widgetKey
          ? { ...widget, colSpan }
          : widget
      )
    }));
  }, []);

  const value: LayoutContextType = {
    mode,
    setMode,
    layout,
    setLayout,
    save,
    reset,
    reorderWidgets,
    toggleWidgetVisibility,
    updateWidgetColSpan
  };

  return (
    <DashboardLayoutContext.Provider value={value}>
      {children}
    </DashboardLayoutContext.Provider>
  );
}

export const useDashboardLayout = (): LayoutContextType => {
  const context = useContext(DashboardLayoutContext);
  if (!context) {
    throw new Error('useDashboardLayout must be used within a LayoutProvider');
  }
  return context;
};
