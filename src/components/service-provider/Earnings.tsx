import React from 'react';
import { FEATURE_FLAGS } from '@/config/featureFlags';
import MIUIServiceProviderEarnings from './MIUIServiceProviderEarnings';
import SPEarningsPage from './widgets/SPEarningsPage';

const Earnings = () => {
  if (FEATURE_FLAGS.USE_NEW_SP_EARNINGS) {
    return <SPEarningsPage />;
  }
  
  return <MIUIServiceProviderEarnings />;
};

export default Earnings;