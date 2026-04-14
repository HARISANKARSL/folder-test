import React from 'react';
import { FEATURE_FLAGS } from '@/config/featureFlags';
import MIUIBookings from './MIUIBookings';
import SPBookingsPage from './widgets/SPBookingsPage';

const Bookings = () => {
  if (FEATURE_FLAGS.USE_NEW_SP_BOOKINGS) {
    return <SPBookingsPage />;
  }
  
  return <MIUIBookings />;
};

export default Bookings;