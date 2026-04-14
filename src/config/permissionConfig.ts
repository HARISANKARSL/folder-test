import { FeatureConfig } from '@/types/permissions';

export const FEATURES = {
  DASHBOARD_VIEW: 'FEA00000004',
  VAULT_MANAGEMENT: 'FEA00000037',
  TIMELINE_VIEW: 'FEA00000038',
  USER_FAMILY_TREE: 'FEA00000033',
  PROFILE_MANAGEMENT: 'FEA00000025',
  RITUAL_BOOKING: 'FEA00000018',
  HERITAGE_GUIDE: 'FEA00000010',
  HERITAGE_USER: 'FEA00000009',
  HERITAGE_ADMIN: 'FEA00000011',
  ADD_NEW_ENTRY: 'FEA00000034',
  ADVANCED_SEARCH: 'FEA00000035',
  BAHI_FAMILY_TREE: 'FEA00000032',
  HERITAGE_RECORD_MANAGEMENT: 'FEA00000013',
  ROLE_MANAGEMENT: 'FEA00000027',
  PERMISSIONS: 'FEA00000028',
  FEATURE: 'FEA00000029',
  FEATURES: 'FEA00000030',
  RITUAL_LOCATION: 'FEA00000006',
  LANGUAGE: 'FEA00000007',
  RITUAL_CATEGORY: 'FEA00000015',
  RITUAL_TYPE: 'FEA00000016',
  ADD_ON_SERVICES: 'FEA00000017',
  LOCATION_MAPPING: 'FEA00000019',
  HERITAGE_GUIDE_MAPPING: 'FEA00000020',
  ADD_ON_SERVICE_MAPPING: 'FEA00000021',
  SETTINGS_VIEW: 'FEA00000023',
  BAHI_BOOKS: 'FEA00000039'
} as const;

export const PERMISSION_CONFIG: Record<string, FeatureConfig> = {

  DASHBOARD_VIEW: {
    featureCode: FEATURES.DASHBOARD_VIEW,
    featureName: 'Dashboard View',
    routes: ['/user'],
    widgets: ['WelcomeWidget', 'QuickStatsWidget', 'RecentActivitiesWidget']
  },

  VAULT_MANAGEMENT: {
    featureCode: FEATURES.VAULT_MANAGEMENT,
    featureName: 'Vault Management',
    routes: ['/vault'],
    widgets: ['VaultStorageWidget', 'RecentMemoriesWidget'],
    actions: {
      create: [
        'upload-button',
        'create-folder-button',
        'create-story-button',
        'upload-fab'
      ],
      update: [
        'edit-memory-button',
        'rename-button',
        'edit-story-button'
      ],
      delete: [
        'delete-memory-button',
        'delete-folder-button',
        'delete-file-button'
      ]
    }
  },

  TIMELINE_VIEW: {
    featureCode: FEATURES.TIMELINE_VIEW,
    featureName: 'Timeline View',
    routes: ['/timeline'],
    widgets: ['TimelineWidget', 'MemoryTimelineWidget']
  },

  USER_FAMILY_TREE: {
    featureCode: FEATURES.USER_FAMILY_TREE,
    featureName: 'User Family Tree',
    routes: ['/explore'],
    widgets: ['FamilyTreeWidget', 'FamilyStatsWidget'],
    actions: {
      create: [
        'add-member-button',
        'add-parent-button',
        'add-spouse-button',
        'add-child-button',
        'add-story-button'
      ],
      update: [
        'edit-member-button',
        'merge-tree-button',
        'edit-person-button'
      ],
      delete: [
        'delete-member-button',
        'remove-person-button'
      ]
    }
  },

  PROFILE_MANAGEMENT: {
    featureCode: FEATURES.PROFILE_MANAGEMENT,
    featureName: 'Profile Management',
    routes: [
      '/family-members',
      '/notifications',
      '/language-settings'
    ],
    actions: {
      update: [
        'edit-profile-button',
        'update-settings-button'
      ]
    }
  },

  RITUAL_BOOKING: {
    featureCode: FEATURES.RITUAL_BOOKING,
    featureName: 'Ritual Booking',
    routes: [
      '/my-rituals',
      '/ritual-confirmation'
    ],
    actions: {
      create: [
        'book-ritual-button',
        'book-ritual-fab'
      ]
    }
  },

  HERITAGE_GUIDE: {
    featureCode: FEATURES.HERITAGE_GUIDE,
    featureName: 'Heritage Guide',
    routes: ['/heritage-guide'],
    widgets: ['HeritageGuideStats', 'BahiBookWidget']
  },

  ADD_NEW_ENTRY: {
    featureCode: FEATURES.ADD_NEW_ENTRY,
    featureName: 'Add New Entry',
    routes: ['/heritage-guide/add-new-bahi'],
    actions: {
      create: [
        'add-bahi-entry-button',
        'create-entry-button'
      ]
    }
  },

  ADVANCED_SEARCH: {
    featureCode: FEATURES.ADVANCED_SEARCH,
    featureName: 'Advanced Search',
    routes: ['/heritage-guide/advanced-search'],
    widgets: ['SearchWidget', 'AdvancedSearchWidget']
  },

  BAHI_FAMILY_TREE: {
    featureCode: FEATURES.BAHI_FAMILY_TREE,
    featureName: 'Bahi Family Tree',
    widgets: ['BahiTreeWidget'],
    actions: {
      create: ['add-bahi-tree-member-button'],
      update: ['edit-bahi-tree-member-button'],
      delete: ['delete-bahi-tree-member-button']
    }
  },

  HERITAGE_RECORD_MANAGEMENT: {
    featureCode: FEATURES.HERITAGE_RECORD_MANAGEMENT,
    featureName: 'Heritage Record Management',
    actions: {
      create: ['create-record-button'],
      update: ['edit-record-button', 'update-record-button'],
      delete: ['delete-record-button', 'remove-record-button']
    }
  },

  HERITAGE_USER: {
    featureCode: FEATURES.HERITAGE_USER,
    featureName: 'Heritage User'
  },

  HERITAGE_ADMIN: {
    featureCode: FEATURES.HERITAGE_ADMIN,
    featureName: 'Heritage Admin'
  },

  BAHI_BOOKS: {
    featureCode: FEATURES.BAHI_BOOKS,
    featureName: 'BahiBooks',
    // Note: This is a tab within /heritage-guide, not a separate route
    // Permission is checked in HeritageGuideTabLayout.tsx
    widgets: ['BahiBooksWidget', 'BahiBooksListWidget'],
    actions: {
      create: ['add-bahi-book-button', 'create-bahi-book-button'],
      update: ['edit-bahi-book-button'],
      delete: ['delete-bahi-book-button']
    }
  }
};

export const getFeatureByCode = (code: string): FeatureConfig | undefined => {
  return Object.values(PERMISSION_CONFIG).find(f => f.featureCode === code);
};

export const getFeatureByRoute = (route: string): FeatureConfig | undefined => {
  // Find all matching features and return the one with the longest (most specific) route match
  let bestMatch: FeatureConfig | undefined;
  let longestMatchLength = 0;

  for (const feature of Object.values(PERMISSION_CONFIG)) {
    if (!feature.routes) continue;

    for (const r of feature.routes) {
      if (route.startsWith(r) && r.length > longestMatchLength) {
        longestMatchLength = r.length;
        bestMatch = feature;
      }
    }
  }

  return bestMatch;
};

export const getFeaturesByRoute = (route: string): FeatureConfig[] => {
  return Object.values(PERMISSION_CONFIG).filter(f =>
    f.routes?.some(r => route.startsWith(r))
  );
};

export const getFeatureByWidget = (widgetId: string): FeatureConfig | undefined => {
  return Object.values(PERMISSION_CONFIG).find(f =>
    f.widgets?.includes(widgetId)
  );
};

export const getFeatureByAction = (actionId: string): { feature: FeatureConfig; actionType: 'create' | 'update' | 'delete' } | undefined => {
  for (const feature of Object.values(PERMISSION_CONFIG)) {
    if (!feature.actions) continue;

    if (feature.actions.create?.includes(actionId)) {
      return { feature, actionType: 'create' };
    }
    if (feature.actions.update?.includes(actionId)) {
      return { feature, actionType: 'update' };
    }
    if (feature.actions.delete?.includes(actionId)) {
      return { feature, actionType: 'delete' };
    }
  }
  return undefined;
};
