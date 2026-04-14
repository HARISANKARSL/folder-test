import Keycloak, { KeycloakConfig, KeycloakInstance } from 'keycloak-js';
import axios from 'axios';
import { toast } from '@/hooks/use-toast';

const keycloakConfig: KeycloakConfig = {
    url: import.meta.env.VITE_KEYCLOAK_BASE_URL,
    realm: import.meta.env.VITE_KEYCLOAK_REALM,
    clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID
};

export const keycloak: KeycloakInstance = new Keycloak(keycloakConfig);

let isInitialized = false;
let initPromise: Promise<boolean> | null = null;

export const initKeycloak = (): Promise<boolean> => {
    if (initPromise) return initPromise;
    if (isInitialized) return Promise.resolve(!!keycloak.authenticated);

    if (window.location.hash.includes('#iss=')) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        setTimeout(() => window.location.reload(), 100);
        return Promise.resolve(false);
    }

    const storedRealm = localStorage.getItem('kc-realm');
    const currentRealm = import.meta.env.VITE_KEYCLOAK_REALM;
    if (storedRealm && storedRealm !== currentRealm) {
        clearKeycloakData();
    }

    initPromise = keycloak
        .init({
            onLoad: 'check-sso',
            checkLoginIframe: false,
            pkceMethod: 'S256'
        })
        .then((authenticated) => {
            isInitialized = true;
            if (authenticated) {
                localStorage.setItem('kc-realm', currentRealm);
            }
            return authenticated;
        })
        .catch((error) => {
            const msg = String(error?.message || error || 'undefined');
            if (msg.includes('can only be initialized once')) {
                isInitialized = true;
                return !!keycloak.authenticated;
            }

            if (msg.includes('token') || msg.includes('session')) {
                clearKeycloakData();
            }

            initPromise = null;
            toast({
                title: 'Authentication Error',
                description: 'Failed to initialize authentication. Please refresh the page.',
                variant: 'destructive',
            });
            throw new Error('Keycloak initialization failed: ' + (error?.message || 'Server configuration issue'));
        });

    return initPromise;
};

export const setupTokenRefresh = (): void => {
    setInterval(() => {
        keycloak.updateToken(70).catch(() => {
            toast({
                title: 'Session Expired',
                description: 'Your session has expired. Redirecting to login...',
                variant: 'destructive',
            });
            setTimeout(() => keycloak.login(), 2000);
        });
    }, 60000);
};

export const getToken = (): string | undefined => {
    return keycloak.token;
};

export const getTokenParsed = (): any => {
    return keycloak.tokenParsed;
};

export const isAuthenticated = (): boolean => {
    return !!keycloak.authenticated;
};

export const login = (): void => {
    keycloak.login({
        redirectUri: window.location.origin + '/'
    });
};

export const clearKeycloakData = (): void => {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
            if (
                key.includes('keycloak') ||
                key.includes('kc-') ||
                key.includes('familya_') ||
                key.includes('purvaj_') ||
                key === 'roleGuard_redirectHistory'
            ) {
                keysToRemove.push(key);
            }
        }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
    sessionStorage.clear();
};

const callLogoutApi = async (accessToken: string): Promise<void> => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL;
    try {
        await axios.post(
            `${baseUrl}/config/config/auth/logout`,
            null,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
            }
        );
    } catch (error) {
        console.error('Logout API call failed:', error);
    }
};

export const logout = async (): Promise<void> => {
    try {
        const accessToken = keycloak.token;

        if (accessToken) {
            await callLogoutApi(accessToken);
        }

        clearKeycloakData();
        // Redirect to home page after logout
        window.location.href = window.location.origin + '/';
    } catch (error) {
        toast({
            title: 'Logout Warning',
            description: 'Logout completed locally. Server notification failed.',
            variant: 'default',
        });
        clearKeycloakData();
        keycloak.logout({
            redirectUri: window.location.origin + '/'
        });
    }
};

export const logoutAndRedirectToLogin = async (): Promise<void> => {
    try {
        const accessToken = keycloak.token;

        if (accessToken) {
            await callLogoutApi(accessToken);
        }

        clearKeycloakData();
        keycloak.login({
            redirectUri: window.location.origin + '/'
        });
    } catch (error) {
        toast({
            title: 'Logout Warning',
            description: 'Logout completed locally. Server notification failed.',
            variant: 'default',
        });
        clearKeycloakData();
        keycloak.login({
            redirectUri: window.location.origin + '/'
        });
    }
};

export const register = (): void => {
    keycloak.register({
        redirectUri: window.location.origin + '/'
    });
};

export const getUserProfile = async (): Promise<any> => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL;
    const token = keycloak.token;
    const userId = keycloak.subject;

    if (!token) {
        toast({
            title: 'Authentication Error',
            description: 'No authentication token available. Please login again.',
            variant: 'destructive',
        });
        throw new Error('No authentication token available');
    }

    if (!userId) {
        toast({
            title: 'User Error',
            description: 'User information not found. Please login again.',
            variant: 'destructive',
        });
        throw new Error('No user ID available');
    }

    const response = await fetch(`${baseUrl}/config/config/heritage-guide/profile/${userId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        try {
            const errorData = await response.json();
            const errorMessage = errorData?.error?.message || errorData?.message || response.statusText;
            const errorCode = errorData?.error?.code || 'PROFILE_ERROR';

            const error: any = new Error(errorMessage);
            error.code = errorCode;
            error.status = response.status;
            error.details = errorData;
            throw error;
        } catch (parseError) {
            const error: any = new Error(`Failed to fetch user profile: ${response.statusText}`);
            error.status = response.status;
            throw error;
        }
    }

    const result = await response.json();
    const profileData = result.data || result;

    if (profileData) {
        profileData.userRole = profileData.role;
        // Only override religion if additionalFields.religion has a value
        // Otherwise keep the existing religion from the API response
        if (profileData.additionalFields?.religion) {
            profileData.religion = profileData.additionalFields.religion;
        }
    }

    return profileData;
};

export const updateUserProfile = async (profileData: any): Promise<any> => {
    const token = keycloak.token;

    if (!token) {
        toast({
            title: 'Authentication Error',
            description: 'No authentication token available. Please login again.',
            variant: 'destructive',
        });
        throw new Error('No authentication token available');
    }

    const currentProfile = await getUserProfile();
    const heritageUserId = currentProfile.id;

    if (!heritageUserId) {
        toast({
            title: 'Update Error',
            description: 'User ID not found. Unable to update profile.',
            variant: 'destructive',
        });
        throw new Error('Heritage user ID not found in profile');
    }

    const payload: any = {
        commonFields: {
            email: currentProfile.email,
            firstName: currentProfile.firstName,
            middleName: currentProfile.middleName || "",
            lastName: currentProfile.lastName
        }
    };

    if (profileData.attributes?.religionName) {
        const religionValue = profileData.attributes.religionName;
        payload.religion = religionValue.charAt(0).toUpperCase() + religionValue.slice(1);
    }

    const baseUrl = import.meta.env.VITE_API_BASE_URL;
    const userRole = localStorage.getItem('familya_role') || '';
    const roleLower = userRole?.toLowerCase() || '';
    const isServiceProvider = roleLower === 'service-provider' || roleLower === 'service_provider' || roleLower === 'heritage_service_provider';
    const isHeritageGuide = roleLower === 'heritage_guide' || roleLower === 'heritage-guide';

    let url: string;
    if (isServiceProvider) {
        url = `${baseUrl}/config/config/heritage-service-provider/${heritageUserId}`;
    } else if (isHeritageGuide) {
        url = `${baseUrl}/config/config/heritage-guide/profile/${heritageUserId}`;
    } else {
        url = `${baseUrl}/config/config/heritage-users/profile/${heritageUserId}`;
    }

    const response = await fetch(url, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update user profile: ${response.statusText} - ${errorText}`);
    }

    if (response.status === 204) {
        return {};
    }

    return response.json();
};
