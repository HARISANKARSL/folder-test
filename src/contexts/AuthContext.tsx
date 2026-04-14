import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserRole, getDefaultRouteForRole } from '@/config/routes';
import { preloadCommonPages, preloadRoleSpecificPages } from '@/utils/pagePreloader';
import { useReligion } from './ReligionContext';
import { showErrorToast, showInfoToast, showWarningToast } from '@/utils/toastUtils';
import { clearAllFilterCache } from '@/utils/filterCache';
import { clearAllTUSData } from '@/services/tusUploadService';
import {
  keycloak,
  initKeycloak,
  setupTokenRefresh,
  login as keycloakLogin,
  logout as keycloakLogout,
  logoutAndRedirectToLogin as keycloakLogoutAndRedirectToLogin,
  register as keycloakRegister,
  getUserProfile as keycloakGetUserProfile
} from '@/services/keycloak';
import { getPrimaryUserRole, hasKeycloakRole, KEYCLOAK_ROLES } from '@/utils/keycloakRoles';
import { AccessDeniedModal } from '@/components/ui/access-denied-modal';
import { ServiceErrorModal } from '@/components/ui/service-error-modal';

// User interface
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  profileImage?: string;
  businessName?: string; 
  region?: string; 
  gotra?: string; 
  location?: string;
  phone?: string;
  religion?: string; 
  createdAt: Date;
  lastLogin: Date;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isInitialized: boolean; 
  isLoggingOut: boolean; 
  login: () => void; 
  handleOAuthLogin: (token: string, refreshToken: string) => Promise<boolean>;
  signup: () => void; 
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  setUser: (user: User | null) => void;
  switchRole: (newRole: UserRole) => void;
  requiresProfileCompletion: boolean;
  setRequiresProfileCompletion: (value: boolean) => void;
}

export interface SignupData {
  email: string;
  phoneNumber?: string;
  password: string;
  confirmPassword?: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  dateOfBirth?: string;
  genderId?: string;
  profileImageId?: string;
  primaryReligionId?: string;
  spiritualGuidePreferenceId?: string;
  religiousStrictnessLevel?: number;
  privacyLevelId?: string;
  notificationFrequencyId?: string;
  culturalContentFilterId?: string;
  acceptTerms?: boolean;
  [key: string]: any;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const STORAGE_KEYS = {
  USER: 'familya_user',
  TOKEN: 'familya_token',
  REFRESH_TOKEN: 'familya_refresh_token',
  ROLE: 'familya_role'
} as const;

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [requiresProfileCompletion, setRequiresProfileCompletion] = useState(false);
  const [showAccessDeniedModal, setShowAccessDeniedModal] = useState(false);
  const [showServiceErrorModal, setShowServiceErrorModal] = useState(false);
  const [serviceErrorConfig, setServiceErrorConfig] = useState<{
    errorType: 'server' | 'network' | 'profile' | 'general';
    title?: string;
    description?: string;
  }>({ errorType: 'general' });
  const navigate = useNavigate();
  const { setReligionByApi } = useReligion();

  // Effect to handle preloading after user login
  useEffect(() => {
    if (user) {
      setTimeout(() => {
        preloadCommonPages();
        preloadRoleSpecificPages(user.role);
      }, 100);
    }
  }, [user]);

  useEffect(() => {
    const initializeKeycloakAuth = async () => {
      try {
        const authenticated = await initKeycloak();
        setIsInitialized(true);

        if (authenticated) {
          setupTokenRefresh();
          await fetchAndSetUserProfile();
        }
      } catch (error) {
        showErrorToast('Authentication initialization failed');
      } finally {
        setIsLoading(false);
      }
    };

    initializeKeycloakAuth();
  }, []);

  const fetchAndSetUserProfile = async () => {
    try {
      const profile = await keycloakGetUserProfile();
      const userRole = getPrimaryUserRole();

      const apiRole = profile.role || profile.userRole;

      // Block HERITAGE_ADMIN users
      if (apiRole === 'HERITAGE_ADMIN') {
        setShowAccessDeniedModal(true);
        setIsLoading(false);
        return;
      }

      if (apiRole !== 'HERITAGE_USER' && apiRole !== 'HERITAGE_GUIDE' && apiRole !== 'HERITAGE_SERVICE_PROVIDER') {
        setShowAccessDeniedModal(true);
        setIsLoading(false);
        return;
      }

      let religion: string | undefined;

      // For service providers, default to universal theme (no religion field)
      if (apiRole === 'HERITAGE_SERVICE_PROVIDER') {
        religion = 'universal';
      } else if (profile.religion) {
        religion = profile.religion;
      }
      else if (profile.attributes && profile.attributes.religionName) {
        religion = Array.isArray(profile.attributes.religionName)
          ? profile.attributes.religionName[0]
          : profile.attributes.religionName;
      }

      const profileCompletionShown = localStorage.getItem('familya_profile_completion_shown');

      if (
        (!religion || religion === 'None' || religion.toLowerCase() === 'none') &&
        !profileCompletionShown
      ) {
        setRequiresProfileCompletion(true);
        religion = 'universal'; 
      } else {
        setRequiresProfileCompletion(false);
      }

      if (religion && religion !== 'None') {
        setReligionByApi({ code: religion } as any);
      } else {
        const storedReligion = localStorage.getItem('familya_religion') || 'universal';
        setReligionByApi({ code: storedReligion } as any);
      }

      const userData: User = {
        id: profile.id,
        email: profile.email || keycloak.tokenParsed?.email || '',
        name: `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || profile.username || 'User',
        role: userRole as UserRole,
        phone: profile.attributes?.Phone?.[0] || profile.attributes?.phone?.[0],
        religion: religion && religion !== 'None' ? religion : (localStorage.getItem('familya_religion') || 'universal'),
        createdAt: new Date(),
        lastLogin: new Date()
      };

      setUser(userData);

      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
      localStorage.setItem(STORAGE_KEYS.ROLE, userData.role);
    } catch (error: any) {
      console.error('[AuthContext] Profile fetch error:', error);

      const errorCode = error?.code || '';
      const errorMessage = error?.message || 'Failed to load user profile';
      const isProfileNotFound =
        errorMessage.toLowerCase().includes('user not found') ||
        errorMessage.toLowerCase().includes('not found') ||
        error?.status === 404;
      const isServiceUnavailable =
        errorCode.includes('CS_') ||
        errorMessage.toLowerCase().includes('service') ||
        errorMessage.toLowerCase().includes('unavailable') ||
        error?.status === 503 ||
        error?.status === 500;
      const isNetworkError =
        !navigator.onLine ||
        error?.code === 'ECONNREFUSED' ||
        errorMessage.toLowerCase().includes('network');

      if (isNetworkError) {
        setServiceErrorConfig({
          errorType: 'network',
          title: 'Connection Error',
          description: 'Unable to connect to the server. Please check your internet connection and try again.',
        });
        setShowServiceErrorModal(true);
      } else if (isProfileNotFound) {
        setServiceErrorConfig({
          errorType: 'profile',
          title: 'Profile Not Found',
          description: 'Your profile could not be found. Please contact support or try registering again.',
        });
        setShowServiceErrorModal(true);
      } else if (isServiceUnavailable) {
        setServiceErrorConfig({
          errorType: 'server',
          title: 'Service Unavailable',
          description: 'The server is currently unavailable. Please try again later.',
        });
        setShowServiceErrorModal(true);
      } else {
        setServiceErrorConfig({
          errorType: 'general',
          title: 'Failed to Load Profile',
          description: 'An error occurred while loading your profile. Please try again.',
        });
        setShowServiceErrorModal(true);
      }

      setIsLoading(false);
    }
  };

  const login = () => {
    keycloakLogin();
  };

  const handleOAuthLogin = async (token: string, refreshToken: string): Promise<boolean> => {
    showInfoToast('Please use the login button to authenticate via Keycloak');
    return false;
  };

  const signup = () => {
    keycloakRegister();
  };

  const logout = async () => {
    if (isLoggingOut) {
      console.log('[AuthContext] Logout already in progress, ignoring duplicate request');
      return;
    }

    setIsLoggingOut(true);

    try {
      await keycloakLogout();

      setUser(null);

      clearAllTUSData();

      localStorage.removeItem('familya_religion');
      localStorage.removeItem('familya_profile_completion_shown');
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.ROLE);
      sessionStorage.clear();

      clearAllFilterCache();
    } catch (error) {
      console.error('[AuthContext] Logout error:', error);
      setIsLoggingOut(false);
      throw error;
    }
  };

  const logoutAndRedirectToLogin = async () => {
    if (isLoggingOut) {
      console.log('[AuthContext] Logout already in progress, ignoring duplicate request');
      return;
    }

    setIsLoggingOut(true);

    try {
      await keycloakLogoutAndRedirectToLogin();

      setUser(null);

      clearAllTUSData();

      localStorage.removeItem('familya_religion');
      localStorage.removeItem('familya_profile_completion_shown');
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.ROLE);
      sessionStorage.clear();

      clearAllFilterCache();
    } catch (error) {
      console.error('[AuthContext] Logout and redirect to login error:', error);
      setIsLoggingOut(false);
      throw error;
    }
  };

  const updateUser = (userData: Partial<User>) => {
    if (!user) return;
    
    const updatedUser = { ...user, ...userData };
    setUser(updatedUser);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
  };

  const switchRole = (newRole: UserRole) => {
    if (!user) return;
    
    const updatedUser = { 
      ...user, 
      role: newRole,
      ...getRoleSpecificData(newRole)
    };
    setUser(updatedUser);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
    localStorage.setItem(STORAGE_KEYS.ROLE, newRole);
    
    const defaultRoute = getDefaultRouteForRole(newRole);
    navigate(defaultRoute);
  };

  const contextValue: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user && !!keycloak.authenticated,
    isInitialized,
    isLoggingOut,
    login,
    handleOAuthLogin,
    signup,
    logout,
    updateUser,
    setUser,
    switchRole,
    requiresProfileCompletion,
    setRequiresProfileCompletion
  };

  // If access denied modal is showing, only show modal on blank background
  if (showAccessDeniedModal) {
    return (
      <AuthContext.Provider value={contextValue}>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <AccessDeniedModal
            isOpen={true}
            onClose={() => setShowAccessDeniedModal(false)}
            onLogout={logoutAndRedirectToLogin}
            isLoggingOut={isLoggingOut}
          />
        </div>
      </AuthContext.Provider>
    );
  }

  // Handler for go home from service error modal - clears tokens like logout
  const handleGoHomeWithLogout = async () => {
    try {
      await keycloakLogoutAndRedirectToLogin();

      setUser(null);

      clearAllTUSData();
      localStorage.removeItem('familya_religion');
      localStorage.removeItem('familya_profile_completion_shown');
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.ROLE);
      sessionStorage.clear();
      clearAllFilterCache();
    } catch (error) {
      console.error('[AuthContext] Go home logout error:', error);
      // Even if logout fails, redirect to home
      window.location.href = '/';
    }
  };

  // If service error modal is showing, show modal on blank background
  if (showServiceErrorModal) {
    return (
      <AuthContext.Provider value={contextValue}>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <ServiceErrorModal
            isOpen={true}
            errorType={serviceErrorConfig.errorType}
            title={serviceErrorConfig.title}
            description={serviceErrorConfig.description}
            onGoHome={handleGoHomeWithLogout}
          />
        </div>
      </AuthContext.Provider>
    );
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const getRoleSpecificData = (role: UserRole, userData?: Partial<SignupData>) => {
  switch (role) {
    case 'user':
      return {
        gotra: userData?.gotra || 'Bharadwaj',
        religion: userData?.religion || 'Hinduism'
      };
    case 'heritage-guide':
      return {
        region: userData?.region || 'Kashi'
      };
    default:
      return {};
  }
};

export default AuthContext;