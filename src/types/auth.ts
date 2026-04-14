import { UserRole as AllowedUserRole } from '@/config/routes';

export type UserRole = AllowedUserRole | 'admin';
export type { AllowedUserRole };

export const ALLOWED_ROLES: AllowedUserRole[] = ['user', 'heritage-guide', 'service-provider'];
export const UNAUTHORIZED_ROLES: ReadonlyArray<UserRole> = ['admin'] as const;
