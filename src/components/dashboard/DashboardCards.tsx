import { useIsMobile } from "@/hooks/use-mobile";
import { motion } from 'framer-motion';

// Import Muslim Portal widgets integrated into Heritage Portal
import FamilyTreeWidget from './widgets/FamilyTreeWidget';
import RecentRitualsWidget from "./widgets/RecentRitualsWidget";
import UpcomingRitualWidget from './widgets/UpcomingRitualWidget';
import VaultCarouselWidget from './widgets/VaultCarouselWidget';
import CommunityWidget from './widgets/CommunityWidget';
import FaithTrackerWidget from './widgets/FaithTrackerWidget';
import LearningWidget from './widgets/LearningWidget';
import AlertsWidget from './widgets/AlertsWidget';

const DashboardCards = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4 lg:space-y-6"
      role="grid"
      aria-label="Dashboard cards"
    >

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
  {/* Left widget (takes 2/3 width) */}
  <motion.div variants={itemVariants} className="sm:col-span-2">
    <FamilyTreeWidget />
  </motion.div>

  {/* Right widget (takes 1/3 width) */}
  <motion.div variants={itemVariants} className="sm:col-span-1">
    <RecentRitualsWidget />
  </motion.div>
</div>


      {/* Row 2: 3 Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        <motion.div variants={itemVariants}>
          <UpcomingRitualWidget />
        </motion.div>
        <motion.div variants={itemVariants}>
          <VaultCarouselWidget />
        </motion.div>
        <motion.div variants={itemVariants}>
          <CommunityWidget />
        </motion.div>
      </div>

      {/* Row 3: 2 Widgets */}
      {/* <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
        <motion.div variants={itemVariants}>
          <FaithTrackerWidget />
        </motion.div>
        <motion.div variants={itemVariants}>
          <LearningWidget />
        </motion.div>
      </div> */}

      {/* Last Row: AlertsWidget Only */}
      {/* <div className="flex justify-center">
        <div className="w-full max-w-md lg:max-w-lg">
          <motion.div variants={itemVariants}>
            <AlertsWidget />
          </motion.div>
        </div>
      </div> */}
    </motion.div>
  );
};

export default DashboardCards;
