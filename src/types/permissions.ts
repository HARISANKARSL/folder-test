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

export type PermissionAction = 'read' | 'create' | 'update' | 'delete';

export interface FeatureConfig {
  featureCode: string;
  featureName: string;
  routes?: string[];
  widgets?: string[];
  actions?: {
    create?: string[];
    update?: string[];
    delete?: string[];
  };
}

export interface PermissionCheckResult {
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  permissions: Permission | null;
}
