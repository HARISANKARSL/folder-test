import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import BahiBooks from './BahiBooks';
import Rituals from './Rituals';
import Stories from './Stories';
import Trees from './Trees';
import Services from './Services';
import Earnings from './Earnings';
import Alerts from './Alerts';
import Search from './Search';
import MIUIHeritageDashboard from './MIUIHeritageDashboard';
import DashboardBanner from './DashboardBanner';
import ParishRecords from './ParishRecords';
import { useReligion } from '@/contexts/ReligionContext';
import FamilyTree from '../familytree/FamilyTree';
import { usePermissions } from '@/contexts/PermissionsContext';
import { FEATURES } from '@/config/permissionConfig';
import { AccessDenied } from '@/components/common/AccessDenied';

const HeritageGuideTabLayout = () => {
  const { religion } = useReligion();
  const { hasFeatureAccess } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'dashboard';

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  return (
    <div className="space-y-6">
      {/* Banner appears on all tabs */}
      {/* <DashboardBanner /> */}
      
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        {/* Navigation is now handled by Header component */}

        <TabsContent value="dashboard" className="space-y-6">
          <MIUIHeritageDashboard />
        </TabsContent>

        <TabsContent value="bahi-books" className="space-y-6">
          {hasFeatureAccess(FEATURES.BAHI_BOOKS) ? (
            religion === 'christian' ? <ParishRecords /> : <BahiBooks />
          ) : (
            <AccessDenied
              variant="inline"
              featureName={religion === 'christian' ? 'Parish Records' : 'Bahi Books'}
            />
          )}
        </TabsContent>

         <TabsContent value="family-tree" className="space-y-6">
          <FamilyTree />
        </TabsContent>

        <TabsContent value="rituals" className="space-y-6">
          <Rituals />
        </TabsContent>

        <TabsContent value="stories" className="space-y-6">
          <Stories />
        </TabsContent>

        <TabsContent value="trees" className="space-y-6">
          <Trees />
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          <Services />
        </TabsContent>

        <TabsContent value="earnings" className="space-y-6">
          <Earnings />
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Alerts />
        </TabsContent>

        <TabsContent value="search" className="space-y-6">
          <Search />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HeritageGuideTabLayout;