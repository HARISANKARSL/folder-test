import React from 'react';
import { FEATURE_FLAGS } from '@/config/featureFlags';
import MIUIRatings from './MIUIRatings';
import SPRatingsPage from './widgets/SPRatingsPage';

const Ratings = () => {
  if (FEATURE_FLAGS.USE_NEW_SP_RATINGS) {
    return <SPRatingsPage />;
  }
  
  return <MIUIRatings />;
};

export default Ratings;