import React from 'react';
import MIUIMyServices from './MIUIMyServices';
import SPMyServicesPage from './widgets/SPMyServicesPage';
import { FEATURE_FLAGS } from '@/config/featureFlags';

const MyServices = () => {
  // Feature flag routing - use new widget-based page when enabled
  return FEATURE_FLAGS.USE_NEW_SP_SERVICES ? <SPMyServicesPage /> : <MIUIMyServices />;
};

export default MyServices;