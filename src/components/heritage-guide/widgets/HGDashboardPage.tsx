import React from 'react';
import { FEATURE_FLAGS } from '@/config/featureFlags';
import MIUIHeritageDashboard from '../MIUIHeritageDashboard';
import HGStatsOverviewWidget from './HGStatsOverviewWidget';
import HGRecentActivityWidget from './HGRecentActivityWidget';
import HGUpcomingEventsWidget from './HGUpcomingEventsWidget';
import HGQuickActionsWidget from './HGQuickActionsWidget';

const HGDashboardPage: React.FC = () => {
  if (!FEATURE_FLAGS.USE_NEW_HG_DASHBOARD) {
    return <MIUIHeritageDashboard />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Heritage Guide Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your heritage guidance services and community connections
        </p>
      </div>

      {/* Widget Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <HGStatsOverviewWidget />
        <HGRecentActivityWidget />
        <HGUpcomingEventsWidget />
        <HGQuickActionsWidget />
      </div>
    </div>
  );
};

export default HGDashboardPage;