import React from 'react';
import UserLayout from './UserLayout';
import HeritageGuideLayout from './HeritageGuideLayout';
import ServiceProviderLayout from './ServiceProviderLayout';
import { PortalThemeProvider, type UserRole } from '@/contexts/PortalThemeContext';

interface LayoutFactoryProps {
  role: UserRole;
  children: React.ReactNode;
}

export const LayoutFactory: React.FC<LayoutFactoryProps> = ({ role, children }) => {
  const renderLayout = () => {
    if (role === 'heritage-guide') {
      return <HeritageGuideLayout>{children}</HeritageGuideLayout>;
    }
    if (role === 'service-provider') {
      return <ServiceProviderLayout>{children}</ServiceProviderLayout>;
    }
    return <UserLayout>{children}</UserLayout>; // Default to user
  };

  return (
    <PortalThemeProvider role={role}>
      {renderLayout()}
    </PortalThemeProvider>
  );
};

export default LayoutFactory;