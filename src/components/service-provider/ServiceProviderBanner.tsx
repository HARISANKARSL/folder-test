import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Calendar, Bell, Clock, Package } from 'lucide-react';

interface ServiceProviderBannerProps {
  todayBookings?: number;
  thisWeekBookings?: number;
  pendingRequests?: number;
  totalServices?: number;
}

const ServiceProviderBanner = ({
  todayBookings = 0,
  thisWeekBookings = 0,
  pendingRequests = 0,
  totalServices = 0
}: ServiceProviderBannerProps) => {
  const [localUserName, setLocalUserName] = useState('');

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('familya_user');
      if (storedUser) {
        const userObject = JSON.parse(storedUser);
        setLocalUserName(userObject.name || '');
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const displayName = localUserName || 'Provider';

  return (
    <div className="relative min-h-[140px] sm:min-h-[160px] md:h-48 w-full overflow-hidden rounded-xl mb-6">
      {/* Background using universal theme color */}
      <div className="absolute inset-0 bg-[#468b78]" />

      {/* Content */}
      <div
        className="relative z-10 h-full flex items-center px-4 sm:px-6 lg:px-8 py-4 sm:py-0"
        style={{ color: 'hsl(var(--primary-foreground))' }}
      >
        {/* Left Section - Name and Stats */}
        <div className="space-y-2 sm:space-y-3 md:space-y-4 flex-1 min-w-0">
          <div>
            <h1 className="font-bold text-white leading-tight mb-1 sm:mb-2" style={{ fontFamily: 'Merriweather' }}>
              <span className="text-base sm:text-lg md:text-xl lg:text-2xl block sm:inline">
                Welcome to{' '}
                <span className="text-white">Familya</span>
                <span style={{ color: '#c4e6a6' }}>Connect</span>
              </span>
              <span className="block sm:inline sm:ml-2 text-lg sm:text-xl md:text-2xl mt-1 sm:mt-0">{displayName}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 md:gap-4 text-white/90" style={{ fontFamily: 'Inter' }}>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Calendar className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="text-xs sm:text-sm">{todayBookings} bookings today</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="text-xs sm:text-sm">{thisWeekBookings} this week</span>
              </div>
              {pendingRequests > 0 && (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Bell className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="text-xs sm:text-sm">{pendingRequests} pending</span>
                </div>
              )}
            </div>
          </div>

          {/* Service Badge */}
          <div className="flex items-center gap-3">
            <Badge
              className="bg-white/20 text-white border border-white/30 hover:bg-white/25 text-xs sm:text-sm"
              style={{ fontFamily: 'Inter' }}
            >
              <Package className="h-3 w-3 mr-1" />
              {totalServices} Active Services
            </Badge>
          </div>
        </div>
      </div>

      {/* Decorative elements - hidden on mobile */}
      <div className="absolute top-4 right-4 opacity-20 hidden sm:block">
        <div className="w-12 h-12 md:w-16 md:h-16 border-2 border-white/40 rounded-full"></div>
      </div>
      <div className="absolute bottom-4 left-4 opacity-20 hidden sm:block">
        <div className="w-6 h-6 md:w-8 md:h-8 border-2 border-white/40 rounded-full"></div>
      </div>
    </div>
  );
};

export default ServiceProviderBanner;
