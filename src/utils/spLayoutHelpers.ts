// Service Provider Layout Constants and Migration Helpers
// Keep version co-located with storage helpers to avoid forking version sources

export const SP_LAYOUT_SCHEMA_VERSION = 'v1';

export const SP_STORAGE_KEYS = {
  LAYOUT: `sp:layout:${SP_LAYOUT_SCHEMA_VERSION}`,
  VISIBILITY: `sp:visibility:${SP_LAYOUT_SCHEMA_VERSION}`,
  SPANS: `sp:spans:${SP_LAYOUT_SCHEMA_VERSION}`,
} as const;

// Layout persistence migration helper with error handling
export const migrateSPLayout = (storedData: any, defaultWidgets: string[]) => {
  try {
    // Check if stored data exists and has valid version
    if (!storedData || storedData.version !== SP_LAYOUT_SCHEMA_VERSION) {
      clearStaleSPLayoutKeys();
      return createDefaultSPLayout(defaultWidgets);
    }

    // Validate widget keys against current registry
    const validWidgetKeys = new Set(defaultWidgets);
    const hasInvalidWidgets = storedData.widgets?.some((w: any) => !validWidgetKeys.has(w.key));

    if (hasInvalidWidgets) {
      clearStaleSPLayoutKeys();
      return createDefaultSPLayout(defaultWidgets);
    }

    return storedData;
  } catch (error) {
    console.warn('SP Layout: LocalStorage read error, using defaults', error);
    return createDefaultSPLayout(defaultWidgets);
  }
};

const clearStaleSPLayoutKeys = () => {
  try {
    // Clear any old or corrupted layout keys
    Object.values(SP_STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    
    // Also clear any old versions
    ['sp:layout:v0', 'sp:visibility:v0', 'sp:spans:v0'].forEach(oldKey => {
      localStorage.removeItem(oldKey);
    });
  } catch (error) {
    console.warn('SP Layout: LocalStorage clear error (private mode?)', error);
  }
};

const createDefaultSPLayout = (defaultWidgets: string[]) => ({
  version: SP_LAYOUT_SCHEMA_VERSION,
  portal: 'service@hindu',
  userId: 'service-provider-1',
  widgets: defaultWidgets.map((key, index) => ({
    key,
    order: index,
    hidden: false,
    colSpan: 1 as const
  }))
});

// Safe LocalStorage helpers with quota/private mode guards
export const safeSaveToStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.warn(`SP Layout: Failed to save ${key} (quota/private mode?)`, error);
    return false;
  }
};

export const safeLoadFromStorage = (key: string) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.warn(`SP Layout: Failed to load ${key}`, error);
    return null;
  }
};

// Production-safe UX telemetry adapter  
export const logUX = (event: string, payload?: Record<string, any>) => {
  const eventData = {
    event,
    payload,
    timestamp: Date.now(),
    portal: 'service@hindu',
    version: SP_LAYOUT_SCHEMA_VERSION
  };

  // Production: Send to analytics service
  // analytics.track(event, eventData);
  
  // Example documented events:
  // sp_dashboard_render: { widgetCount, visibleWidgets, mode }
  // sp_widget_reorder: { widgetId, oldIndex, newIndex, newOrder }
  // sp_layout_change: { action: 'hide'|'show'|'span', widgetId, value }
};