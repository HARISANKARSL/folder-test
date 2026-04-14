import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProfileCompletionModal from '@/components/common/ProfileCompletionModal';

interface ProfileCompletionWrapperProps {
  children: React.ReactNode;
}
const ProfileCompletionWrapper: React.FC<ProfileCompletionWrapperProps> = ({ children }) => {
  const { requiresProfileCompletion, setRequiresProfileCompletion, isAuthenticated } = useAuth();

  const handleComplete = () => {
    setRequiresProfileCompletion(false);
  };

  return (
    <>
      {children}
      {isAuthenticated && requiresProfileCompletion && (
        <ProfileCompletionModal
          open={true}
          onComplete={handleComplete}
        />
      )}
    </>
  );
};

export default ProfileCompletionWrapper;
