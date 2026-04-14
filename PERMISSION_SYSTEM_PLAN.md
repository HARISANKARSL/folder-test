# Permission-Based Access Control System - Implementation Plan

## Executive Summary

Implement a comprehensive permission-based access control system that works alongside the existing role-based system. Users must have BOTH the correct role AND specific permissions to access features. The system will completely hide inaccessible features and show an Access Denied page for unauthorized route access attempts.

---

## System Requirements

### Design Decisions (From User Input)
- **Access Model**: Role + Permission (AND logic) - Both must be satisfied
- **Data Management**: Separate PermissionsContext for permissions data
- **Feature Mapping**: Central configuration file (permissionConfig.ts)
- **UX Pattern**: Hide features completely (no disabled states)
- **Security**: Multi-layer protection with Access Denied fallbacks

### API Response Format
```json
{
  "permissions": [
    {
      "permissionId": "string",
      "featureId": "string",
      "featureName": "Vault Management",
      "featureCode": "FEA00000037",
      "featureDescription": "string",
      "canRead": true,
      "canCreate": true,
      "canUpdate": true,
      "canDelete": true,
      "valueAccess": "none"
    }
  ]
}
```

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Application Entry                        │
│                    (App.tsx with Providers)                  │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ├──> AuthContext (existing)
                       │    - User authentication
                       │    - Role information
                       │
                       └──> PermissionsContext (NEW)
                            - Permissions array from API
                            - Permission checking methods
                            - Loading state
                            │
                            ├──> permissionConfig.ts
                            │    - Feature code to route/widget mapping
                            │    - Required permission definitions
                            │
                            ├──> usePermissions hook
                            │    - hasPermission(feature, action)
                            │    - canAccessRoute(path)
                            │    - getFeaturePermissions(feature)
                            │
                            ├──> PermissionGuard (NEW)
                            │    - Wraps routes
                            │    - Shows AccessDenied if no permission
                            │
                            ├──> PermissionGate (NEW)
                            │    - Wraps components/buttons
                            │    - Hides children if no permission
                            │
                            └──> AccessDenied component (NEW)
                                 - Full page for route access denial
                                 - Modal for action access denial
```

---

## Implementation Plan

### Phase 1: Core Infrastructure

#### 1.1 Create Permission Types
**File**: `src/types/permissions.ts`

```typescript
// Permission entity from API
export interface Permission {
  permissionId: string;
  featureId: string;
  featureName: string;
  featureCode: string;
  featureDescription: string;
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  valueAccess: string;
}

// CRUD Action types
export type PermissionAction = 'read' | 'create' | 'update' | 'delete';

// Feature configuration
export interface FeatureConfig {
  featureCode: string;
  featureName: string;
  routes?: string[];           // Routes that require this permission
  widgets?: string[];          // Dashboard widgets that require this permission
  actions?: {
    create?: string[];         // Component IDs that need canCreate
    update?: string[];         // Component IDs that need canUpdate
    delete?: string[];         // Component IDs that need canDelete
  };
}
```

#### 1.2 Create Permission Configuration
**File**: `src/config/permissionConfig.ts`

Map feature codes to application routes, widgets, and actions:

```typescript
import { FeatureConfig } from '@/types/permissions';

export const PERMISSION_CONFIG: Record<string, FeatureConfig> = {
  // User Portal Features
  DASHBOARD_VIEW: {
    featureCode: 'FEA00000004',
    featureName: 'Dashboard View',
    routes: ['/user'],
    widgets: ['WelcomeWidget', 'QuickStatsWidget', 'RecentActivitiesWidget']
  },

  VAULT_MANAGEMENT: {
    featureCode: 'FEA00000037',
    featureName: 'Vault Management',
    routes: ['/vault'],
    widgets: ['VaultStorageWidget', 'RecentMemoriesWidget'],
    actions: {
      create: ['upload-button', 'create-folder-button', 'create-story-button'],
      update: ['edit-memory-button', 'rename-button'],
      delete: ['delete-memory-button', 'delete-folder-button']
    }
  },

  TIMELINE_VIEW: {
    featureCode: 'FEA00000038',
    featureName: 'Timeline View',
    routes: ['/timeline'],
    widgets: ['TimelineWidget']
  },

  USER_FAMILY_TREE: {
    featureCode: 'FEA00000033',
    featureName: 'User Family Tree',
    routes: ['/explore'],
    widgets: ['FamilyTreeWidget'],
    actions: {
      create: ['add-member-button', 'add-story-button'],
      update: ['edit-member-button', 'merge-tree-button'],
      delete: ['delete-member-button']
    }
  },

  PROFILE_MANAGEMENT: {
    featureCode: 'FEA00000025',
    featureName: 'Profile Management',
    routes: ['/family-members', '/notifications', '/language-settings'],
    actions: {
      update: ['edit-profile-button']
    }
  },

  RITUAL_BOOKING: {
    featureCode: 'FEA00000018',
    featureName: 'Ritual Booking',
    routes: ['/my-rituals', '/ritual-confirmation'],
    actions: {
      create: ['book-ritual-button', 'book-ritual-fab']
    }
  },

  // Heritage Guide Features
  HERITAGE_GUIDE_DASHBOARD: {
    featureCode: 'FEA00000010',
    featureName: 'Heritage Guide',
    routes: ['/heritage-guide']
  },

  ADD_NEW_ENTRY: {
    featureCode: 'FEA00000034',
    featureName: 'Add new entry',
    routes: ['/heritage-guide/add-new-bahi'],
    actions: {
      create: ['add-bahi-entry-button']
    }
  },

  ADVANCED_SEARCH: {
    featureCode: 'FEA00000035',
    featureName: 'Advanced Search',
    routes: ['/heritage-guide/advanced-search']
  },

  BAHI_FAMILY_TREE: {
    featureCode: 'FEA00000032',
    featureName: 'Bahi Family Tree',
    routes: ['/heritage-guide'] // Tab-based
  },

  HERITAGE_RECORD_MANAGEMENT: {
    featureCode: 'FEA00000013',
    featureName: 'Heritage Record Management',
    actions: {
      create: ['create-record-button'],
      update: ['edit-record-button'],
      delete: ['delete-record-button']
    }
  }
};


// New feature needed add follow below steps
Quick Reference: All Files That May Need Updates

 Configuration (ALWAYS UPDATE)

 1. src/config/permissionConfig.ts - Feature code + config

 Routes (IF FEATURE HAS PAGES)

 2. src/App.tsx - Route definition with guards
 3. src/components/layout/hooks/useHeaderNavigation.ts - Navigation detection

 Components (UPDATE AS NEEDED)

 4. src/pages/[Feature].tsx - Main feature page
 5. src/components/[feature]/[Feature]Sidebar.tsx - Sidebar actions
 6. src/components/[feature]/[Feature]Card.tsx - Item cards
 7. src/components/[feature]/widgets.tsx - Widgets
 8. src/components/layout/Header.tsx - FAB buttons or menu items
 9. src/components/heritage-guide/[Feature].tsx - Heritage guide pages
 10. src/components/heritage-guide/widgets.tsx - Heritage guide widgets

 Testing (VERIFY)

 11. Manual testing with different permission combinations
 12. Integration testing with role switching