import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useReligion, Religion } from '@/contexts/ReligionContext';
import { useAuth } from '@/contexts/AuthContext';
import { updateUserProfile } from '@/services/keycloak';
import { toast } from 'sonner';

interface ProfileCompletionModalProps {
  open: boolean;
  onComplete: () => void;
}

// Religion options matching religionData.ts
const religionOptions: { id: Religion; name: string; description: string }[] = [
  { id: 'hindu', name: 'Hindu', description: 'Sanatana Dharma traditions' },
  { id: 'muslim', name: 'Muslim', description: 'Islamic faith and heritage' },
  { id: 'sikh', name: 'Sikh', description: 'Sikh Dharma and Guru teachings' },
  { id: 'christian', name: 'Christian', description: 'Christian faith and traditions' },
  { id: 'buddhist', name: 'Buddhist', description: 'Buddhist teachings and heritage' },
  { id: 'jain', name: 'Jain', description: 'Jain philosophy and traditions' },
  { id: 'parsi', name: 'Parsi', description: 'Zoroastrian faith and culture' },
  { id: 'tribal', name: 'Tribal', description: 'Indigenous traditions and wisdom' },
  { id: 'bahai', name: "Bahá'í", description: 'Unity in diversity and service' },
  { id: 'universal', name: 'Universal', description: 'General heritage and culture' },
];

// Keep religion as normalized value for Keycloak
// This ensures consistency - we always store "hindu", "muslim", etc.
const getReligionValueForKeycloak = (religion: Religion): string => {
  // Return the religion as-is (already normalized)
  // This matches what we expect in normalizeReligionCode
  return religion;
};

/**
 * ProfileCompletionModal component
 * Shown after Keycloak login if required profile fields (religion) are missing
 * Allows user to select religion or skip to use universal theme
 */
const ProfileCompletionModal: React.FC<ProfileCompletionModalProps> = ({
  open,
  onComplete,
}) => {
  const { religion, setReligion } = useReligion();
  const { updateUser, user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [selectedReligion, setSelectedReligion] = useState<Religion>(religion || 'universal');
  const [showWarning, setShowWarning] = useState(false);

  const handleContinueClick = () => {
    // Don't show warning for universal
    if (selectedReligion === 'universal') {
      handleSave();
    } else {
      // Show warning for all other religions
      setShowWarning(true);
    }
  };

  const handleConfirmSave = async () => {
    setShowWarning(false);
    await handleSave();
  };

  const handleSave = async () => {
    setIsSaving(true);

    try {
      // Get religion value for Keycloak (keeping it normalized)
      const keycloakReligionValue = getReligionValueForKeycloak(selectedReligion);

      // Update profile with religionName as string (not array)
      await updateUserProfile({
        attributes: {
          religionName: keycloakReligionValue
        }
      });

      // Store in localStorage
      localStorage.setItem('familya_religion', selectedReligion);
      localStorage.setItem('familya_profile_completion_shown', 'true');

      // Update religion context
      setReligion(selectedReligion);

      // Update local user state
      if (user) {
        updateUser({ religion: selectedReligion });
      }

      toast.success('Profile updated successfully!');
      onComplete();
    } catch (error) {
      toast.error('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSkip = async () => {
    setIsSaving(true);

    try {
      // Keep religion as 'None' so modal shows again on next login
      await updateUserProfile({
        attributes: {
          religionName: 'None'
        }
      });

      // Store 'None' as religion
      localStorage.setItem('familya_religion', 'universal');
      // Don't set 'familya_profile_completion_shown' so modal appears again next time

      // Update religion context to universal for now
      setReligion('universal');

      // Update local user state
      if (user) {
        updateUser({ religion: 'None' });
      }

      toast.info('You can select your religion next time you login');
      onComplete();
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) handleSkip(); }}>
      <DialogContent
        className="sm:max-w-[500px]"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Complete Your Profile
          </DialogTitle>
          <DialogDescription className="text-base pt-2">
            We need a bit more information to personalize your experience.
            Please select your faith to continue, or skip to use the universal theme.
          </DialogDescription>
        </DialogHeader>

        <div className="py-6 space-y-3">
          <label className="text-sm font-medium text-foreground">
            Select Your Faith
          </label>

          <Select
            value={selectedReligion}
            onValueChange={(value) => setSelectedReligion(value as Religion)}
          >
            <SelectTrigger className="w-full h-12">
              <SelectValue placeholder="Choose your faith">
                {religionOptions.find(r => r.id === selectedReligion)?.name}
              </SelectValue>
            </SelectTrigger>

            <SelectContent>
              {religionOptions.map((option) => (
                <SelectItem
                  key={option.id}
                  value={option.id}
                >
                  <div className="flex flex-col py-1">
                    <span className="font-medium">{option.name}</span>
                    <span className="text-xs text-foreground/70">
                      {option.description}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="bg-muted/30 rounded-lg p-4 mb-4">
          <h4 className="text-sm font-semibold mb-2">Why do we need this?</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Customize your dashboard with relevant content</li>
            <li>• Use appropriate terminology for your faith tradition</li>
            <li>• Show ceremonies and rituals specific to your religion</li>
            <li>• Provide culturally appropriate guidance and resources</li>
          </ul>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={handleSkip}
            disabled={isSaving}
            className="w-full sm:w-auto"
          >
            Skip for Now
          </Button>
          <Button
            onClick={handleContinueClick}
            disabled={isSaving}
            className="w-full sm:w-auto"
          >
            {isSaving ? 'Saving...' : 'Continue'}
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Warning Dialog */}
      <AlertDialog open={showWarning} onOpenChange={setShowWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Religion Selection</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Your religion cannot be changed until further notice. Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmSave}>
              Yes, Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
};

export default ProfileCompletionModal;
