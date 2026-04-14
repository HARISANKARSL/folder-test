import React from 'react';
import MIUIServices from './MIUIServices';
import HGWelcomeBanner from './HGWelcomeBanner';

const Services = () => {
  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <HGWelcomeBanner
        todayRituals={3}
        thisWeekRituals={8}
        pendingRequests={2}
        upcomingFestival="Pitru Paksha"
        daysToFestival={12}
      />
      <MIUIServices />
    </div>
  );
};
export default Services;