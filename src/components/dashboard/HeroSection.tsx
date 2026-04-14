import { Plus, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ReligionAdaptation, useReligion } from "@/contexts/ReligionContext";
import { usePermissions } from "@/contexts/PermissionsContext";
import { FEATURES } from "@/config/permissionConfig";
import { AddFamilyMemberDialog } from "@/components/explore/AddFamilyMemberDialog";
import BookRitualModal from "@/components/ritual/RitualBookingModal";
import { RELIGION_BACKGROUNDS } from "@/utils/religionData";
import { apiPost } from "@/api/commonApi";
import { FAMILY_TREE_ENDPOINT } from "@/api/endpoint";
import { useToggle } from "@/contexts/ToggleContext";

interface HeroSectionProps {
  isNewUser?: boolean;
  userName?: string;
  greeting?: string;
  terminology?: ReligionAdaptation["terminology"];
  onAddFamilyMember?: () => void;
  onBookRitual?: () => void;
}

const HeroSection = ({
  isNewUser = false,
  userName = "Devotee",
  greeting,
  terminology,
  onAddFamilyMember,
  onBookRitual,
}: HeroSectionProps) => {
  const navigate = useNavigate();
  const { religion, adaptation } = useReligion();
  const { toggle } = useToggle();
  const { profileData, loading: isLoadingProfile, hasPermission } = usePermissions();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isRitualModalOpen, setIsRitualModalOpen] = useState(false);

  // Permission checks for buttons
  const canAddFamilyMember = hasPermission(FEATURES.USER_FAMILY_TREE, 'create');
  const canBookRitual = hasPermission(FEATURES.RITUAL_BOOKING, 'create');
  const [userProfile, setUserProfile] = useState<{
    firstName?: string;
    middleName?: string;
    lastName?: string;
  }>({});
  const [formData, setFormData] = useState<any>({});

  // Read user profile from context (no API call)
  useEffect(() => {
    if (profileData) {
      const attrs = profileData.attributes || {};

      const userData = {
        firstName: profileData.firstName || "",
        middleName: attrs.middleName?.[0] || "",
        lastName: profileData.lastName || "",
      };

      if (
        userData.firstName ||
        userData.middleName ||
        userData.lastName
      ) {
        setUserProfile(userData);
      }
    }
  }, [profileData]);

  const getFullUserName = () => {
    if (isLoadingProfile) {
      return "Loading...";
    }

    const { firstName, middleName, lastName } = userProfile;

    const nameArray = [firstName, middleName, lastName].filter(
      (name) => name && name.trim() !== ""
    );

    if (nameArray.length > 0) {
      const fullName = nameArray.join(" ");
      return fullName;
    }

    const fallbackName = userName || "Devotee";
    return fallbackName;
  };

  const currentReligion = religion || "universal";
  const currentGreeting =
    greeting || adaptation?.greeting || "Welcome to Your Heritage Journey";
  const currentTerminology = terminology ||
    adaptation?.terminology || {
      familyTree: "Family Tree",
      ceremony: "Ritual",
      heritage: "Heritage",
      religiousGuide: "Guide",
      community: "Community",
    };

  const displayUserName = getFullUserName();

  const backgroundImage = RELIGION_BACKGROUNDS[currentReligion];

  const personalizedGreeting = currentGreeting.split("!")[0];

  const renderGreeting = () => {
    const greetingText = personalizedGreeting;

    if (currentReligion === "universal") {
      return "Welcome to FamilyaConnect";
    }

    if (greetingText.includes("FamilyaConnect")) {
      return greetingText;
    } else if (
      greetingText.includes("Familya") &&
      greetingText.includes("Connect")
    ) {
      return greetingText;
    } else {
      return greetingText;
    }
  };

  const handleDialogSubmit = async (data: any) => {
    try {
      const response = await apiPost(
        FAMILY_TREE_ENDPOINT.FAMILY_CREATE,
        data
      );
      toggle();
    } catch (error) {
      console.error("Failed to create family member:", error);
    }
  };

  return (
    <div className="relative overflow-hidden hero-gradient rounded-2xl p-4 sm:p-6 md:p-8 mb-8 liquid-glass shadow-glow shadow-2xl border border-border/30 min-h-[300px]">
      {/* Background Image */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url('${backgroundImage}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent" />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-[268px] text-center px-2 sm:px-4">
        <div className="mb-6 sm:mb-8 space-y-3 sm:space-y-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold font-serif leading-tight px-2">
            <span className="text-white/95">
              {renderGreeting()}, {displayUserName}
            </span>
          </h1>

          <p className="text-sm sm:text-base md:text-lg leading-relaxed max-w-3xl text-white/90 px-2">
            {adaptation.description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-center justify-center w-full max-w-md sm:max-w-none">
          {canAddFamilyMember && (
            <Button
              variant="primary"
              size="default"
              onClick={() => {
                setIsAddMemberOpen(true);
                onAddFamilyMember?.();
              }}
              className="rounded-full shadow-lg w-full sm:w-auto"
            >
              <Plus className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">Add Family Member</span>
            </Button>
          )}

          {canBookRitual && (
            <Button
              variant="secondary"
              size="default"
              onClick={() => {
                setIsRitualModalOpen(true);
                onBookRitual?.();
              }}
              className="rounded-full bg-white shadow-lg hover:bg-white/90 hover:translate-x-0.5 hover:text-black w-full sm:w-auto"
            >
              <Calendar className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">Book Next Ritual</span>
            </Button>
          )}
        </div>
      </div>

      <AddFamilyMemberDialog
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
        onSubmit={handleDialogSubmit}
        setFormData={setFormData}
        formData={formData}
        relationType={null}
        isEditMode={false}
      />

      <BookRitualModal
        isOpen={isRitualModalOpen}
        onClose={() => setIsRitualModalOpen(false)}
        context="ritual"
      />
    </div>
  );
};

export default HeroSection;
