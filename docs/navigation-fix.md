# Navigation Bug Report & Fix

## Issue Summary
The Dashboard component is not properly responding to URL changes when navigating between different routes like `/user`, `/explore`, `/vault`, and `/celebrates-culture`. Each of these routes should display different content based on the portal configuration.

## System Architecture Overview

The Purvaj Heritage Portal uses a configuration-driven approach for rendering pages:

1. **React Router**: Routes like `/explore`, `/vault` all render the same `Dashboard` component
2. **Portal Configuration**: Different content is loaded based on the current route path
3. **PortalProvider**: Maintains state about the current page and resolves configurations
4. **Dashboard Component**: Renders sections and widgets defined in the configuration

This approach allows for a more maintainable system where pages can be defined in configuration files rather than hardcoded React components.

## Root Causes

1. **Missing Context Interface Method**: The `PortalProvider` context interface was missing the `setCurrentRoute` method needed for route change communication.

2. **Route State Management**: While routes were being detected in the Dashboard component, there was no mechanism to update the PortalProvider with the current route to ensure proper content loading.

3. **Route-Content Mapping**: The system relies on mapping routes to page definitions in the portal configuration, but this wasn't properly connected between components.

## Applied Fixes

1. **PortalProvider Interface Update**:
   - Added `setCurrentRoute` method to the `PortalContextType` interface
   - Added state management for `currentRoute` in the provider
   - Included the method in the context value

2. **Dashboard Route Detection**:
   - Updated the Dashboard component to detect route changes using `useLocation`
   - Added a `useEffect` to call `setCurrentRoute` when the location changes
   - Added debugging to track route changes and page resolution

3. **Page Resolution Enhancement**:
   - Modified the page resolution logic in `PortalProvider` to consider both the current location and explicitly set routes
   - Added debugging to verify proper page resolution

4. **Widget Props Handling**:
   - Fixed how props are passed to the `DraggableWidget` component to match its interface
   - Ensured that proper column spans are assigned

## Testing Steps

1. Log in to the portal
2. Navigate to the dashboard at `/user`
3. Click on navigation links to go to `/explore`, `/vault`, and `/celebrates-culture`
4. Verify that the content updates appropriately for each route
5. Check the console for debug messages showing the correct page loading

## Redirection Issue Fix

We discovered an additional issue where navigation to routes like `/explore` or `/vault` would initially show the correct page but then redirect back to `/user`. The root cause was in the AuthContext:

1. **Problematic useEffect**: There was a useEffect in AuthContext that was triggering a redirect to the default route (`/user`) whenever the user state changed
2. **Solution**: Removed the automatic redirection from the useEffect and moved it to only occur during the actual login process
3. **Implementation**: 
   - Modified AuthContext.tsx to only preload pages in the useEffect but not navigate
   - Updated the login function to handle the initial navigation after login
   - Created helper utilities in navigationHelpers.ts for route debugging

## Future Improvements

1. Add proper error handling for routes that don't match any configured pages
2. Implement a fallback mechanism for missing widgets
3. Add loading indicators during page transitions
4. Consider implementing React Router's `useRoutes` for more sophisticated routing
5. Add tests to verify navigation behavior

## Technical Flow Diagram

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│                 │       │                 │       │                 │
│  React Router   │──────▶│  PortalProvider │──────▶│    Dashboard    │
│    /explore     │       │ resolvePortal() │       │  renderSection  │
│                 │       │                 │       │                 │
└─────────────────┘       └─────────────────┘       └─────────────────┘
        │                         │                         │
        │                         │                         │
        ▼                         ▼                         ▼
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│                 │       │                 │       │                 │
│  location.path  │──────▶│   currentPage   │──────▶│   getWidget()   │
│      state      │       │      state      │       │  from registry  │
│                 │       │                 │       │                 │
└─────────────────┘       └─────────────────┘       └─────────────────┘
```

## Code Flow

1. User clicks navigation link to `/explore`
2. React Router updates location
3. Dashboard component detects location change via useEffect
4. Dashboard calls `setCurrentRoute('/explore')` on PortalProvider
5. PortalProvider calls `getPageByRoute` to find page config for '/explore'
6. PortalProvider updates `currentPage` state with new page config
7. Dashboard re-renders with new `currentPage` data
8. Dashboard renders sections and widgets from the page config
