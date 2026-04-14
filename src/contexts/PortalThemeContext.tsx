import React, { createContext, useContext } from 'react';

export interface PortalTheme {
  primary: string;
  accent: string;
  background: string;
}

// Define all possible frontend roles here
export type UserRole = 'user' | 'heritage-guide' | 'service-provider' | 'admin' | 'moderator';

const roleThemes: Record<UserRole, PortalTheme> = {
  user: { 
    primary: '#4C5C3F', 
    accent: '#C66C2C', 
    background: '#F3EFE9' 
  },
  'heritage-guide': {
    primary: '#5C3D2E',
    accent: '#DD7230',
    background: '#EDF5ED'
  },
  'service-provider': { 
    primary: '#233142', 
    accent: '#F95959', 
    background: '#F4F4F4' 
  },
  // Add themes for the new roles
  admin: { 
    primary: '#64748b', // slate-500
    accent: '#0ea5e9', // sky-500
    background: '#f1f5f9' // slate-100
  },
  moderator: { 
    primary: '#d97706', // amber-600
    accent: '#16a34a', // green-600
    background: '#fefce8' // yellow-50
  }
};

export const PortalThemeContext = createContext<PortalTheme>(roleThemes.user);

export const usePortalTheme = (): PortalTheme => {
  return useContext(PortalThemeContext);
};

export const getThemeForRole = (role: UserRole): PortalTheme => {
  return roleThemes[role] || roleThemes.user;
};

interface PortalThemeProviderProps {
  children: React.ReactNode;
  role: UserRole;
}

export const PortalThemeProvider: React.FC<PortalThemeProviderProps> = ({ 
  children, 
  role 
}) => {
  const theme = getThemeForRole(role);

  return (
    <PortalThemeContext.Provider value={theme}>
      {children}
    </PortalThemeContext.Provider>
  );
};