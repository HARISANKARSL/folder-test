# Service Provider Portal - Developer Guide

## Architecture Overview

The Service Provider Portal uses a modular, widget-based architecture that enables:
- **Customizable Dashboards**: Drag-and-drop reordering, hide/show toggles, column spanning
- **Feature-Flag Rollouts**: Safe deployment with instant rollback capability  
- **Code Splitting**: Widgets loaded dynamically via registry pattern
- **Type Safety**: Centralized types with no `any` casts
- **Accessibility**: Full keyboard support, screen reader compatibility

## Widget System

### Registry Pattern
Widgets are registered in `src/portals/registry.tsx`:

```typescript
'SPStatsOverview': { component: SPStatsOverviewWidget, defaultProps: {} },
'SPTodaysBookings': { component: SPTodaysBookingsWidget, defaultProps: {} },
// ... 7 total widgets
```

### Widget Keys (Default Order)
1. `SPStatsOverview` - 4 main stats (Bookings Today: 3, Monthly Earnings: ₹28,450, etc.)
2. `SPTodaysBookings` - Today's booking list with contact actions
3. `SPRecentActivity` - Activity feed (bookings, ratings, approvals, payments)
4. `SPQuickActions` - Add Service, Analytics, Notifications
5. `SPPerformanceStats` - Monthly metrics (bookings, satisfaction, customers)
6. `SPFestivalAlert` - Festival notifications and special offers
7. `SPTopServiceAreas` - Location-based booking analytics

### Column Spans
- **1 Column**: Sidebar widgets (Quick Actions, Performance Stats, Festival Alert, Top Areas)
- **2 Columns**: Content widgets (Today's Bookings, Recent Activity)  
- **3 Columns**: Overview widgets (Stats Overview spans full width)

## Persistence & Storage

### LocalStorage Keys
```typescript
sp:layout:v1      // Widget order, visibility, column spans
sp:visibility:v1  // Hide/show state per widget
sp:spans:v1       // Column span preferences
```

### Schema Versioning
- **Current Version**: `v1` (defined in `SP_LAYOUT_SCHEMA_VERSION`)
- **Migration**: Automatic fallback to defaults for unknown widgets or version mismatches
- **Error Handling**: Graceful degradation for LocalStorage quota/private mode

## Feature Flags

### Production Safety
```typescript
// Default: false in production, true in development
USE_NEW_SP = process.env.NODE_ENV === 'production' ? false : true;
```

### Rollout Strategy
1. **Internal/Test Org**: Enable flag for testing
2. **Staged Rollout**: 10% → 50% → 100% user base
3. **Instant Rollback**: Flip flag to false (no redeploy needed)

## Theme Integration

### Hindu Theme Tokens
All widgets use semantic design tokens from `index.css`:
```css
--primary: hsl(25, 100%, 40%)     /* Saffron */
--accent: hsl(200, 100%, 40%)     /* Sacred Blue */
--success: hsl(120, 60%, 50%)     /* Prosperity Green */
--warning: hsl(45, 100%, 60%)     /* Gold */
```

### No Hardcoded Colors
❌ **Wrong**: `className="text-orange-500 bg-blue-100"`
✅ **Correct**: `className="text-primary bg-[#468b78]/10"`

## Accessibility Standards

### Keyboard Support
- **Tab Order**: Follows visual order, preserved after reordering
- **Drag & Drop**: Space/Enter to pick up, arrows to move, Space/Enter to drop
- **Focus Rings**: Visible on all interactive controls

### Screen Reader Support
- **Landmarks**: `role="region"`, `role="main"`, proper heading structure
- **Live Announcements**: "Moved {widget} to position {n} of {total}"
- **Widget Descriptions**: `aria-describedby` with usage instructions

### WCAG AA Compliance
- **Contrast**: All text meets AA standards against Hindu theme
- **Labels**: All controls have accessible names
- **Keyboard Navigation**: No mouse-only interactions

## Development Workflows

### Adding New Widgets
1. Create widget component in `src/components/service-provider/widgets/`
2. Add types to `src/types/service.ts`
3. Register in `src/portals/registry.tsx`
4. Update config order in `src/portals/configs/hindu/service.ts`
5. Add snapshot test

### Testing Guidelines
```bash
# Unit tests with coverage
npm run test

# A11y validation
npm run test:a11y

# Bundle analysis
npm run build:analyze
```

### Performance Monitoring
- **Lighthouse**: A11y ≥ 95, Performance within 5% of legacy
- **Core Web Vitals**: FCP, TTI, CLS tracked via telemetry
- **Chunk Sizes**: Widget code-splitting prevents bloat

## Telemetry Events

### Documented Events
```typescript
logUX('sp_dashboard_render', { 
  widgetCount, visibleWidgets, mode 
});

logUX('sp_widget_reorder', { 
  widgetId, oldIndex, newIndex, newOrder 
});

logUX('sp_layout_change', { 
  action: 'hide'|'show'|'span', widgetId, value 
});
```

### Production Adapter
Events route through `logUX()` stub → analytics service integration point.

## Cross-References

- **Portal Architecture**: See detailed architecture document for config/registry patterns
- **Layout Provider**: Shared system across User/Heritage portals
- **Widget Composition**: Reusable across Muslim/Christian service portals
- **Design Tokens**: Hindu theme extensible to other religious contexts

## Troubleshooting

### Common Issues
- **LocalStorage Errors**: Handled gracefully with fallback to defaults
- **Widget Not Loading**: Check registry key spelling and import path
- **Layout Reset**: Clear `sp:*:v1` keys or increment schema version
- **Focus Issues**: Verify `tabIndex` and `aria-*` attributes

### Debug Tools
```javascript
// Console helpers (development only)
localStorage.getItem('sp:layout:v1')  // View saved layout
logUX.history                         // View telemetry events
```