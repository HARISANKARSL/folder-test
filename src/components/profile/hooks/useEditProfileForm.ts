import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { updateProfile, uploadProfilePicture } from "@/api/userService";
import { getUserProfile as keycloakGetUserProfile, keycloak } from "@/services/keycloak";
import { getStates, getDistricts, getCastes, getCountries, getGotras, getPrivacyLevels } from "@/api/master";
import { usePermissions } from "@/contexts/PermissionsContext";

// Regex pattern for valid names: letters, spaces, hyphens, apostrophes (no numbers)
const namePattern = /^[A-Za-z\s'-]+$/;

const profileSchema = z.object({
  firstName: z.string()
    .min(1, "First name is required")
    .max(50, "First name cannot exceed 50 characters")
    .regex(namePattern, "First name should only contain letters"),
  middleName: z.string().optional(),
  lastName: z.string()
    .min(1, "Last name is required")
    .max(50, "Last name cannot exceed 50 characters")
    .regex(namePattern, "Last name should only contain letters"),
  dateOfBirth: z.string().optional(),
  genderId: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string().email("Invalid email format").optional(),
  profileImageId: z.string().optional(),
  bio: z.string().optional(),
  addressLine1: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  postalCode: z.string().optional(),
  privacyLevelId: z.string().optional(),
  // UI-only fields for display (not sent to backend)
  district: z.string().optional(),
  village: z.string().optional(),
  caste: z.string().optional(),
  gotra: z.string().optional(),
  kuldevta: z.string().optional(),
  motherTongue: z.string().optional(),
  religionId: z.string().optional(),
  occupation: z.string().optional(),
  education: z.string().optional(),
  workCity: z.string().optional(),
  fatherName: z.string().optional(),
  motherName: z.string().optional(),
  spouseName: z.string().optional(),
  children: z.array(z.string()).optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

export const states = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export const castes = [
  "General",
  "OBC",
  "SC",
  "ST",
  "EWS",
];

export const gotras = [
  "Bharadwaj",
  "Kashyap",
  "Vashisht",
  "Agastya",
  "Atri",
  "Jamadagni",
  "Gautam",
  "Vishwamitra",
  "Parashar",
  "Angiras",
];

export const religions = [
  "Hindu",
  "Muslim",
  "Christian",
  "Sikh",
  "Buddhist",
  "Jain",
  "Other",
];

export const languages = [
  "Hindi",
  "English",
  "Bengali",
  "Telugu",
  "Marathi",
  "Tamil",
  "Urdu",
  "Gujarati",
  "Malayalam",
  "Kannada",
  "Odia",
  "Punjabi",
  "Assamese",
  "Maithili",
  "Sanskrit",
];

export const occupations = [
  "Software Engineer",
  "Doctor",
  "Teacher",
  "Business Owner",
  "Government Employee",
  "Private Employee",
  "Lawyer",
  "Engineer",
  "Accountant",
  "Farmer",
  "Student",
  "Retired",
  "Other",
];

export const educationLevels = [
  "High School",
  "Intermediate",
  "Bachelor's Degree",
  "Master's Degree",
  "Doctorate",
  "Diploma",
  "Professional Course",
  "Other",
];

export const countries = [
  "India",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "Singapore",
  "UAE",
  "Other",
];

export const useEditProfileForm = ({ onClose }: { onClose: () => void }) => {
  const { toast } = useToast();
  const { refetchPermissions } = usePermissions();
  const [isLoading, setIsLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [children, setChildren] = useState<string[]>([]);
  const [newChild, setNewChild] = useState("");
  const [availableDistricts, setAvailableDistricts] = useState<any[]>([]);
  const [profileImageUrl, setProfileImageUrl] = useState<string>("");
  const [profileData, setProfileData] = useState<any>(null);

  // Profile picture upload state
  const [profilePicKey, setProfilePicKey] = useState<string>("");
  const [profilePicThumbNailKey, setProfilePicThumbNailKey] = useState<string>("");
  const [pendingImageUpload, setPendingImageUpload] = useState<boolean>(false);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false); // Guard against multiple submissions

  // Master data states
  const [statesData, setStatesData] = useState<any[]>([]);
  const [districtsData, setDistrictsData] = useState<any[]>([]);
  const [castesData, setCastesData] = useState<any[]>([]);
  const [countriesData, setCountriesData] = useState<any[]>([]);
  const [gotrasData, setGotrasData] = useState<any[]>([]);
  const [privacyLevelsData, setPrivacyLevelsData] = useState<any[]>([]);
  const [selectedStateCode, setSelectedStateCode] = useState<string>("");

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {},
  });

  // Fetch master data on mount - COMMENTED OUT FOR NOW
  // useEffect(() => {
  //   const fetchMasterData = async () => {
  //     try {
  //       const [statesResult, castesResult, countriesResult, gotrasResult, privacyLevelsResult] = await Promise.all([
  //         getStates(),
  //         getCastes(),
  //         getCountries(),
  //         getGotras(),
  //         getPrivacyLevels(),
  //       ]);

  //       setStatesData(statesResult);
  //       setCastesData(castesResult);
  //       setCountriesData(countriesResult);
  //       setGotrasData(gotrasResult);
  //       setPrivacyLevelsData(privacyLevelsResult);
  //     } catch (error) {
  //       console.error('Error fetching master data:', error);
  //     }
  //   };
  //   fetchMasterData();
  // }, []);

  // Fetch districts when state changes - COMMENTED OUT FOR NOW
  // useEffect(() => {
  //   const fetchDistricts = async () => {
  //     if (selectedStateCode) {
  //       try {
  //         const districtsResult = await getDistricts(selectedStateCode);
  //         setDistrictsData(districtsResult);
  //         setAvailableDistricts(districtsResult);
  //       } catch (error) {
  //         console.error('Error fetching districts:', error);
  //         setDistrictsData([]);
  //         setAvailableDistricts([]);
  //       }
  //     } else {
  //       setDistrictsData([]);
  //       setAvailableDistricts([]);
  //     }
  //   };
  //   fetchDistricts();
  // }, [selectedStateCode]);

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const profile = await keycloakGetUserProfile();
        if (profile) {
          // Map heritage-guide API response to form data
          // API returns data directly (not in arrays)
          const data = {
            id: profile.id, // Heritage user ID for updates and profile picture upload
            firstName: profile.firstName || "",
            middleName: profile.middleName || "",
            lastName: profile.lastName || "",
            email: profile.email || "",
            religion: profile.religion || "",
            profilePicPresignedUrl: profile.profilePicPresignedUrl || "",
            profilePicThumbnailPresignedUrl: profile.profilePicThumbnailPresignedUrl || "",
            // Fields we're not using but keeping for compatibility
            dateOfBirth: "",
            genderId: undefined,
            phoneNumber: "",
            profileImageId: "",
            bio: "",
            addressLine1: "",
            city: "",
            state: "",
            country: "",
            postalCode: "",
            privacyLevelId: "",
            district: "",
            village: "",
            caste: "",
            gotra: "",
            kuldevta: "",
            motherTongue: "",
            religionId: undefined,
            occupation: "",
            education: "",
            workCity: "",
            fatherName: "",
            motherName: "",
            spouseName: "",
            children: [],
            // Additional fields for display
            gender: undefined,
            primaryReligion: profile.religion ? { code: profile.religion.toUpperCase(), name: profile.religion } : undefined,
            profilePictureUrl: "",
          };

          setProfileData(data);
          form.reset({
            firstName: data.firstName,
            middleName: data.middleName,
            lastName: data.lastName,
            dateOfBirth: data.dateOfBirth,
            genderId: data.genderId,
            phoneNumber: data.phoneNumber,
            email: data.email,
            profileImageId: data.profileImageId,
            bio: data.bio,
            addressLine1: data.addressLine1,
            city: data.city,
            state: data.state,
            country: data.country,
            postalCode: data.postalCode,
            privacyLevelId: data.privacyLevelId,
            district: data.district,
            village: data.village,
            caste: data.caste,
            gotra: data.gotra,
            kuldevta: data.kuldevta,
            motherTongue: data.motherTongue,
            religionId: data.religionId,
            occupation: data.occupation,
            education: data.education,
            workCity: data.workCity,
            fatherName: data.fatherName,
            motherName: data.motherName,
            spouseName: data.spouseName,
            children: data.children,
          });
          // Set profile image URL from presigned URLs
          setProfileImageUrl(data.profilePicPresignedUrl || data.profilePicThumbnailPresignedUrl || data.profilePictureUrl || "");
          setChildren(data.children || []);
          // Reset profile pic keys when loading fresh data
          setProfilePicKey("");
          setProfilePicThumbNailKey("");
          setPendingImageUpload(false);

          // Set state code to load districts if state is present
          if (data.state && statesData.length > 0) {
            const matchingState = statesData.find(s => s.name === data.state);
            if (matchingState) {
              setSelectedStateCode(matchingState.code);
            }
          }
        } else {
          setProfileData(null);
        }
      } catch (error) {
        console.error('[Profile] Failed to load profile:', error);
        setProfileData(null);
        toast({
          title: "Error",
          description: "Failed to load profile data.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [form, toast, statesData]);

  // Add/remove children logic
  const addChild = () => {
    if (newChild.trim()) {
      const updatedChildren = [...children, newChild.trim()];
      setChildren(updatedChildren);
      form.setValue("children", updatedChildren);
      setNewChild("");
    }
  };

  const removeChild = (index: number) => {
    const updatedChildren = children.filter((_, i) => i !== index);
    setChildren(updatedChildren);
    form.setValue("children", updatedChildren);
  };

  // Upload profile picture
  const uploadProfileImage = useCallback(async (file: File): Promise<boolean> => {
    const userId = profileData?.id;

    if (!userId) {
      toast({
        title: "Error",
        description: "User ID not found. Cannot upload profile picture.",
        variant: "destructive",
      });
      return false;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast({
        title: "File Too Large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return false;
    }

    setIsUploadingImage(true);
    try {
      const response = await uploadProfilePicture(userId, file);

      if (response.success && response.data) {
        // Store the keys for later save
        setProfilePicKey(response.data.fileKey);
        setProfilePicThumbNailKey(response.data.thumbnailKey);
        // Update the preview URL
        setProfileImageUrl(response.data.fileUrl);
        // Mark that there's a pending upload
        setPendingImageUpload(true);
        // No toast on success - user can see the image update and the warning message
        return true;
      } else {
        toast({
          title: "Upload Failed",
          description: response.message || "Failed to upload profile picture.",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      console.error('Profile picture upload error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred during upload.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsUploadingImage(false);
    }
  }, [profileData?.id, toast]);

  // Only send the fields that match your backend format
  const onSubmit = async (data: ProfileFormData) => {
    // Guard against multiple submissions
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setIsLoading(true);
    try {
      // Get heritage user ID from profile data
      const heritageUserId = profileData?.id;

      if (!heritageUserId) {
        toast({
          title: "Error",
          description: "User ID not found. Please try logging in again.",
          variant: "destructive",
        });
        return;
      }

      // Prepare the update body with only the fields we need
      const updateBody: any = {
        email: data.email,
        firstName: data.firstName,
        middleName: data.middleName || "",
        lastName: data.lastName
      };

      // Add profile picture keys if they were uploaded
      if (profilePicKey) {
        updateBody.profilePicKey = profilePicKey;
      }
      if (profilePicThumbNailKey) {
        updateBody.profilePicThumbNailKey = profilePicThumbNailKey;
      }

      // Get user role from localStorage to determine which API endpoint to use
      const userRole = localStorage.getItem('familya_role') || '';
      const response = await updateProfile(updateBody, heritageUserId, userRole);

      // Only show success toast if we get a 200 response with success status
      if (response?.success && response?.status === 200) {
        toast({
          title: "Success",
          description: "Your profile has been updated successfully.",
        });
        setEditMode(false);
        // Reset pending upload flag after successful save
        setPendingImageUpload(false);
        // Refresh profile data in context so header updates with new name/image
        await refetchPermissions();
        // Close modal only after successful update
        if (onClose) onClose();
      } else if (response?.validationErrors) {
        response.validationErrors.forEach((err: any) => {
          form.setError(err.field as keyof ProfileFormData, {
            message: err.message
          });
        });
        toast({
          title: "Validation Error",
          description: "Please check the form for errors.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: response?.message || "Failed to update profile. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Profile update error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setIsSubmitting(false);
    }
  };

  return {
    form,
    isLoading,
    profileData,
    children,
    newChild,
    setNewChild,
    availableDistricts,
    addChild,
    removeChild,
    editMode,
    setEditMode,
    profileImageUrl,
    setProfileImageUrl,
    onSubmit,
    // Profile picture upload
    uploadProfileImage,
    isUploadingImage,
    pendingImageUpload,
    // Master data
    states: statesData,
    districts: districtsData,
    castes: castesData,
    countries: countriesData,
    gotras: gotrasData,
    privacyLevels: privacyLevelsData,
    setSelectedStateCode,
  };
};