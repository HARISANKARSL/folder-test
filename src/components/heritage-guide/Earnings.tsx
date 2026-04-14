import React from 'react';
import MIUIEarnings from './MIUIEarnings';
import HGWelcomeBanner from './HGWelcomeBanner';

const Earnings = () => {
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
      <MIUIEarnings />
    </div>
  );
};
export default Earnings;