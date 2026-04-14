import { keycloak } from '../services/keycloak';
import { UserRole } from '@/types/auth';
import { UserRole as AllowedUserRole } from '@/config/routes';

export const KEYCLOAK_ROLES = {
    HERITAGE_USER: 'HERITAGE_USER',
    HERITAGE_GUIDE: 'HERITAGE_GUIDE',
    HERITAGE_SERVICE_PROVIDER: 'HERITAGE_SERVICE_PROVIDER',
    HERITAGE_ADMIN: 'HERITAGE_ADMIN'
} as const;

const KEYCLOAK_TO_FRONTEND_ROLE_MAP: Record<string, UserRole> = {
    'HERITAGE_USER': 'user',
    'HERITAGE_GUIDE': 'heritage-guide',
    'HERITAGE_SERVICE_PROVIDER': 'service-provider',
    'HERITAGE_ADMIN': 'admin'
};

export const extractKeycloakRoles = (): string[] => {
    const tokenParsed = keycloak.tokenParsed;
    if (!tokenParsed) return [];

    const roles: string[] = [];

    if (tokenParsed.realm_access?.roles) {
        roles.push(...tokenParsed.realm_access.roles);
    }

    const clientId = import.meta.env.VITE_KEYCLOAK_CLIENT_ID;
    if (tokenParsed.resource_access?.[clientId]?.roles) {
        roles.push(...tokenParsed.resource_access[clientId].roles);
    }

    return roles;
};

export const getPrimaryUserRole = (): UserRole => {
    const keycloakRoles = extractKeycloakRoles();

    const rolePriority = [
        'HERITAGE_ADMIN',
        'HERITAGE_SERVICE_PROVIDER',
        'HERITAGE_GUIDE',
        'HERITAGE_USER'
    ];

    for (const roleCode of rolePriority) {
        if (keycloakRoles.includes(roleCode)) {
            return KEYCLOAK_TO_FRONTEND_ROLE_MAP[roleCode] || 'user';
        }
    }

    return 'user';
};

export const hasKeycloakRole = (role: string): boolean => {
    const roles = extractKeycloakRoles();
    return roles.includes(role);
};

export const hasAnyKeycloakRole = (roles: string[]): boolean => {
    const userRoles = extractKeycloakRoles();
    return roles.some(role => userRoles.includes(role));
};

export const hasAllKeycloakRoles = (roles: string[]): boolean => {
    const userRoles = extractKeycloakRoles();
    return roles.every(role => userRoles.includes(role));
};

export const getAllUserRoles = (): UserRole[] => {
    const keycloakRoles = extractKeycloakRoles();
    const frontendRoles: UserRole[] = [];

    keycloakRoles.forEach(roleCode => {
        const frontendRole = KEYCLOAK_TO_FRONTEND_ROLE_MAP[roleCode];
        if (frontendRole && !frontendRoles.includes(frontendRole)) {
            frontendRoles.push(frontendRole);
        }
    });

    return frontendRoles.length > 0 ? frontendRoles : ['user'];
};

export const mapFrontendRoleToKeycloak = (frontendRole: UserRole): string[] => {
    const keycloakRoles: string[] = [];

    Object.entries(KEYCLOAK_TO_FRONTEND_ROLE_MAP).forEach(([keycloakRole, mappedRole]) => {
        if (mappedRole === frontendRole) {
            keycloakRoles.push(keycloakRole);
        }
    });

    return keycloakRoles;
};
