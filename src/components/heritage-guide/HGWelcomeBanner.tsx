import React, { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { usePermissions } from '@/contexts/PermissionsContext';

interface HGWelcomeBannerProps {
  todayRituals?: number;
  thisWeekRituals?: number;
  pendingRequests?: number;
  upcomingFestival?: string;
  daysToFestival?: number;
}

const HGWelcomeBanner: React.FC<HGWelcomeBannerProps> = ({
  todayRituals = 3,
  thisWeekRituals = 8,
  pendingRequests = 2,
  upcomingFestival = 'Pitru Paksha',
  daysToFestival = 12,
}) => {
  const { profileData } = usePermissions();
  const [userName, setUserName] = useState('');

  useEffect(() => {
    // Get user name from profile data or localStorage
    if (profileData?.firstName) {
      setUserName(profileData.firstName + (profileData.lastName ? ` ${profileData.lastName}` : ''));
    } else {
      try {
        const storedUser = localStorage.getItem('familya_user');
        if (storedUser) {
          const userObject = JSON.parse(storedUser);
          setUserName(userObject.name?.split(' ')[0] || 'Guide');
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, [profileData]);

  const displayName = userName || 'Guide';

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl mb-6"
      style={{
        background: 'linear-gradient(135deg, hsl(var(--accent)) 0%, hsl(var(--accent-light)) 50%, hsl(var(--heritage-terra)) 100%)',
      }}
    >
      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between p-6 lg:p-8 gap-6">
        {/* Left Section - Greeting */}
        <div className="flex-1 text-white">
          <h1
            className="text-2xl lg:text-3xl font-bold mb-2"
            style={{ fontFamily: 'Merriweather, serif' }}
          >
            Namaste, {displayName}{}
          </h1>
          <p className="text-white/90 text-sm lg:text-base mb-4">
            You have {todayRituals} ritual{todayRituals !== 1 ? 's' : ''} scheduled today
          </p>

          {/* Festival Badge */}
          <Badge
            className="bg-white/20 hover:bg-white/30 text-white border border-white/30 backdrop-blur-sm px-3 py-1.5"
          >
            <Calendar className="h-3.5 w-3.5 mr-2" />
            {upcomingFestival} in {daysToFestival} days
          </Badge>
        </div>

        {/* Right Section - Stats Cards */}
        <div className="flex gap-3 lg:gap-4">
          {/* Today Card */}
          <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl px-6 py-4 text-center min-w-[100px] lg:min-w-[120px]">
            <p className="text-white/80 text-xs font-medium uppercase tracking-wider mb-1">
              Today
            </p>
            <p className="text-white text-3xl lg:text-4xl font-bold">
              {todayRituals}
            </p>
          </div>

          {/* This Week Card */}
          <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl px-6 py-4 text-center min-w-[100px] lg:min-w-[120px]">
            <p className="text-white/80 text-xs font-medium uppercase tracking-wider mb-1">
              This Week
            </p>
            <p className="text-white text-3xl lg:text-4xl font-bold">
              {thisWeekRituals}
            </p>
          </div>

          {/* Pending Card */}
          <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl px-6 py-4 text-center min-w-[100px] lg:min-w-[120px]">
            <p className="text-white/80 text-xs font-medium uppercase tracking-wider mb-1">
              Pending
            </p>
            <p className="text-white text-3xl lg:text-4xl font-bold">
              {pendingRequests}
            </p>
          </div>
        </div>
      </div>

      {/* Decorative gradient overlay for smoother transition */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: 'radial-gradient(circle at 80% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)',
        }}
      />
    </div>
  );
};

export default HGWelcomeBanner;
