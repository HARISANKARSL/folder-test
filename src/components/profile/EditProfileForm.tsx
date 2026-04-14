import React, { useEffect, useState, useRef } from "react";
import { format } from "date-fns";
import {
  CalendarIcon,
  Pencil,
  Loader,
  AlertCircle,
  HelpCircle,
  X,
  User,
  Eye,
  Mail,
  Phone,
  MapPin,
  Calendar as CalendarIconSolid,
  CircleCheck,
  AlertTriangle,
  BadgeCheck,
  Camera,
  Home,
  Briefcase,
  Users,
  Shield,
  Globe2,
  Trash2,
  Download,
  Upload,
  ImageIcon,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  useEditProfileForm,
  states,
  castes,
  gotras,
  languages,
  occupations,
  educationLevels,
  countries,
} from "./hooks/useEditProfileForm";
import { getGenders, getReligions } from "@/api/master";
// import { checkEmailAvailability } from "@/api/auth"; // Removed - Keycloak handles email validation
import ProfileImageUploader, { ProfileImageUploaderHandle } from "./ProfileImageUploader";
import { toast } from "sonner";

const EditProfileForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const {
    form,
    isLoading,
    profileData,
    children,
    newChild,
    setNewChild,
    availableDistricts,
    addChild,
    removeChild,
    onSubmit,
    editMode,
    setEditMode,
    profileImageUrl,
    // Profile picture upload
    uploadProfileImage,
    isUploadingImage,
    pendingImageUpload,
    // Master data
    states: statesData,
    castes: castesData,
    countries: countriesData,
    gotras: gotrasData,
    privacyLevels: privacyLevelsData,
    setSelectedStateCode,
  } = useEditProfileForm({ onClose });

  const [genders, setGenders] = useState<any[]>([]);
  const [religions, setReligions] = useState<any[]>([]);
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [localProfileImageUrl, setLocalProfileImageUrl] = useState<string>(profileImageUrl || '');
  const imageUploaderRef = useRef<ProfileImageUploaderHandle>(null);

  // Sync local state with hook state
  useEffect(() => {
    setLocalProfileImageUrl(profileImageUrl || '');
  }, [profileImageUrl]);

  // Profile completeness threshold (can be updated from API later)
  const [completenessThreshold, setCompletenessThreshold] = useState(19);
  const [showReminderCard, setShowReminderCard] = useState(false);

  // Calculate profile completeness
  const calculateProfileCompleteness = () => {
    // Define all tracked fields (use proper type checking)
    const fieldsToCheck = [
      'dateOfBirth', 'state', 'district', 'village', 'caste', 'motherTongue',
      'middleName', 'gotra', 'kuldevta', 'occupation', 'education',
      'fatherName', 'motherName', 'bio', 'phoneNumber', 'email'
    ] as const;

    const filledFields = fieldsToCheck.filter(field => {
      try {
        const value = form.getValues(field);
        return value && String(value).trim() !== '';
      } catch {
        return false;
      }
    }).length;

    return Math.round((filledFields / fieldsToCheck.length) * 100);
  };

  const profileCompleteness = calculateProfileCompleteness();

  // Show reminder card periodically if profile is incomplete
  useEffect(() => {
    if (!editMode && profileCompleteness < completenessThreshold) {
      // Show reminder after 3 seconds of viewing profile
      const timer = setTimeout(() => {
        setShowReminderCard(true);
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      setShowReminderCard(false);
    }
  }, [editMode, profileCompleteness, completenessThreshold]);

  useEffect(() => {
    // Set hardcoded gender values instead of API call
    setGenders([
      { id: '1', name: 'Male' },
      { id: '2', name: 'Female' },
      { id: '3', name: 'Other' }
    ]);
  }, []);

  // Email change handler - Keycloak handles validation
  const handleEmailChange = (value: string) => {
    form.setValue("email", value);
    setProfileErrors((prev) => ({ ...prev, email: "" }));
  };

  // Edit/Save logic
  const handleEditToggle = () => setEditMode(!editMode);

  // Form submit
  const handleSubmit = form.handleSubmit(onSubmit);

  // Common styling for input fields
  const getInputStyles = () => cn(
    "font-semibold border transition-colors",
    editMode
      ? "bg-white text-gray-900 border-gray-300 hover:border-gray-400 focus:border-primary"
      : "bg-white text-gray-900 border-gray-300 cursor-default"
  );

  // Common styling for select fields
  const getSelectStyles = () => cn(
    "font-semibold transition-colors",
    editMode
      ? "bg-white text-gray-900 border-gray-300 hover:border-gray-400 focus:border-primary"
      : "bg-white text-gray-900 border-gray-300 cursor-default"
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show "No data found" if no profile data
  if (!profileData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] text-gray-500">
        <HelpCircle className="w-8 h-8 mb-2 text-muted" />
        <span>No data found</span>
      </div>
    );
  }

  const handleCancelEdit = () => {
    setEditMode(false);
    form.reset();
  };

  // Profile View Component
  const ProfileView = () => (
    <div className="space-y-6">
      {/* Header with Edit Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Profile Details</h2>
        <Button
          type="button"
          variant="outline"
          onClick={handleEditToggle}
          className="flex items-center gap-2"
        >
          <Pencil className="w-4 h-4" />
          Edit Profile 
        </Button>
      </div>

      {/* Profile Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side - Profile Image and Quick Info */}
        <div className="lg:col-span-1">
          <Card className="p-6">
            {/* Profile Image */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative">
                {profileImageUrl ? (
                  <img
                    src={profileImageUrl}
                    alt="Profile"
                    className="w-32 h-32 rounded-full object-cover border-4 border-primary/20 shadow-xl"
                    onError={(e) => {
                      // Fallback to default avatar on error
                      (e.target as HTMLImageElement).style.display = 'none';
                      (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                ) : null}
                <div className={`w-32 h-32 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border-4 border-primary/20 shadow-xl ${profileImageUrl ? 'hidden' : ''}`}>
                  <User className="w-16 h-16 text-primary/60" />
                </div>
              </div>

              {/* Display Name with Verification */}
              <div className="flex items-center justify-center gap-2 mt-4">
                <h3 className="text-xl font-bold text-gray-900 text-center">
                  {[form.watch('firstName'), form.watch('lastName')].filter(Boolean).join(' ') || profileData?.displayName}
                </h3>
                {(profileData?.emailVerified || profileData?.phoneVerified) && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center justify-center w-6 h-6 bg-blue-600 rounded-full cursor-default" onClick={(e) => e.preventDefault()}>
                          <CircleCheck className="w-6 h-6 text-white" />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Account Verified</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>

              {/* Profile Completeness - Hidden for now */}
              {/* <div className="mt-4 w-full">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Profile Completeness</span>
                  <span className="text-sm font-bold text-primary">{profileCompleteness}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${profileCompleteness}%` }}
                  />
                </div>
              </div> */}
            </div>

            {/* Quick Contact Info */}
            <div className="space-y-3 border-t pt-4">
              {form.watch('email') && (
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700 break-all">{form.watch('email')}</span>
                </div>
              )}
              {form.watch('phoneNumber') && (
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">{form.watch('phoneNumber')}</span>
                </div>
              )}
              {(form.watch('village') || form.watch('district') || form.watch('state')) && (
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">
                    {[form.watch('village'), form.watch('district'), form.watch('state')].filter(Boolean).join(', ')}
                  </span>
                </div>
              )}
              {form.watch('dateOfBirth') && (
                <div className="flex items-center gap-3">
                  <CalendarIconSolid className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">
                    {format(new Date(form.watch('dateOfBirth')), 'PPP')}
                  </span>
                </div>
              )}
              {profileData?.primaryReligion && (
                <div className="flex items-center gap-3">
                  <Globe2 className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">{profileData.primaryReligion.name}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Profile Completion Reminder Card - Currently not used */}
          {/* {showReminderCard && profileCompleteness < completenessThreshold && (
            <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-blue-50/50 animate-in fade-in slide-in-from-bottom-2 duration-500 relative mt-6">
              <CardContent className="p-6 relative">
                <button
                  onClick={() => setShowReminderCard(false)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition-colors z-10"
                  aria-label="Close reminder"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="flex flex-col items-start gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <AlertCircle className="w-6 h-6 text-primary" />
                    </div>
                    <h4 className="font-semibold text-gray-900">Complete Your Profile</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Your profile is incomplete. Adding more information helps us provide better recommendations and connect you with your heritage.
                  </p>
                  <div className="flex gap-1 w-full">
                    <Button
                      size="sm"
                      onClick={() => {
                        setShowReminderCard(false);
                        handleEditToggle();
                      }}
                      className="text-xs flex-1"
                    >
                      Complete Now
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowReminderCard(false)}
                      className="text-xs flex-1"
                    >
                      Remind Me Later
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )} */}
        </div>

        {/* Right Side - Profile Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">First Name</label>
                  <p className="text-base font-semibold text-gray-900">{form.watch('firstName') || '—'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Last Name</label>
                  <p className="text-base font-semibold text-gray-900">{form.watch('lastName') || '—'}</p>
                </div>
                {form.watch('dateOfBirth') && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Date of Birth</label>
                    <p className="text-base font-semibold text-gray-900">
                      {format(new Date(form.watch('dateOfBirth')), 'PPP')}
                    </p>
                  </div>
                )}
                {profileData?.gender && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Gender</label>
                    <p className="text-base font-semibold text-gray-900">{profileData.gender.name}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="w-5 h-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {form.watch('email') && (
                  <div className="min-w-0">
                    <label className="text-sm font-medium text-gray-600">Email</label>
                    <p className="text-base font-semibold text-gray-900 break-all">{form.watch('email')}</p>
                  </div>
                )}
                {form.watch('phoneNumber') && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Phone Number</label>
                    <p className="text-base font-semibold text-gray-900">{form.watch('phoneNumber')}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Location Information */}
          {(form.watch('state') || form.watch('district') || form.watch('village')) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Location Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {form.watch('state') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">State</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('state')}</p>
                    </div>
                  )}
                  {form.watch('district') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">District</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('district')}</p>
                    </div>
                  )}
                  {form.watch('village') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Village/Town</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('village')}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Cultural Information */}
          {(form.watch('caste') || form.watch('gotra') || form.watch('kuldevta') || form.watch('motherTongue') || form.watch('country') || profileData?.primaryReligion) && (
            <Card>
              <CardHeader>
                <CardTitle>Cultural Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {profileData?.primaryReligion && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Religion</label>
                      <p className="text-base font-semibold text-gray-900">{profileData.primaryReligion.name}</p>
                    </div>
                  )}
                  {form.watch('caste') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Caste</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('caste')}</p>
                    </div>
                  )}
                  {form.watch('gotra') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Gotra</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('gotra')}</p>
                    </div>
                  )}
                  {form.watch('kuldevta') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Kuldevta</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('kuldevta')}</p>
                    </div>
                  )}
                  {form.watch('motherTongue') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Mother Tongue</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('motherTongue')}</p>
                    </div>
                  )}
                  {form.watch('country') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Country</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('country')}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Professional Information */}
          {(form.watch('occupation') || form.watch('education') || form.watch('workCity')) && (
            <Card>
              <CardHeader>
                <CardTitle>Professional Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {form.watch('occupation') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Occupation</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('occupation')}</p>
                    </div>
                  )}
                  {form.watch('education') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Education</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('education')}</p>
                    </div>
                  )}
                  {form.watch('workCity') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Work City</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('workCity')}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Family Information */}
          {(form.watch('fatherName') || form.watch('motherName') || form.watch('spouseName') || children.length > 0) && (
            <Card>
              <CardHeader>
                <CardTitle>Family Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {form.watch('fatherName') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Father's Name</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('fatherName')}</p>
                    </div>
                  )}
                  {form.watch('motherName') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Mother's Name</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('motherName')}</p>
                    </div>
                  )}
                  {form.watch('spouseName') && (
                    <div>
                      <label className="text-sm font-medium text-gray-600">Spouse's Name</label>
                      <p className="text-base font-semibold text-gray-900">{form.watch('spouseName')}</p>
                    </div>
                  )}
                </div>
                {children.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Children</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {children.map((child, index) => (
                        <Badge key={index} variant="secondary">
                          {child}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Privacy Settings */}
          {profileData?.privacyLevel && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Privacy Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {profileData.privacyLevel.code === 'PUBLIC' && (
                      <Eye className="w-5 h-5 text-green-600" />
                    )}
                    {profileData.privacyLevel.code === 'PRIVATE' && (
                      <Shield className="w-5 h-5 text-red-600" />
                    )}
                    {profileData.privacyLevel.code === 'FRIENDS_ONLY' && (
                      <Users className="w-5 h-5 text-blue-600" />
                    )}
                    {profileData.privacyLevel.code === 'CUSTOM' && (
                      <Shield className="w-5 h-5 text-orange-600" />
                    )}
                    <div>
                      <p className="text-base font-semibold text-gray-900">{profileData.privacyLevel.name}</p>
                      {profileData.privacyLevel.description && (
                        <p className="text-sm text-gray-500">{profileData.privacyLevel.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Bio */}
          {form.watch('bio') && (
            <Card>
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed">{form.watch('bio')}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {!editMode ? (
          <ProfileView />
        ) : (
          <div className="space-y-6">
            {/* Header with Cancel/Save buttons */}
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Edit Profile</h2>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelEdit}
                  disabled={isLoading}
                  size="sm"
                  className="h-9"
                >
                  <X className="w-4 h-4 mr-1.5" />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  size="sm"
                  className="h-9 bg-primary hover:bg-primary/90"
                >
                  {isLoading ? (
                    <>
                      <Loader className="w-4 h-4 mr-1.5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CircleCheck className="w-4 h-4 mr-1.5" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Main Edit Layout - Similar to View Profile */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Side - Profile Image */}
              <div className="lg:col-span-1">
                <Card className="p-6">
                  {/* Profile Image with Upload */}
                  <div className="flex flex-col items-center">
                    <div className="relative group">
                      {profileImageUrl ? (
                        <>
                          <img
                            src={profileImageUrl}
                            alt="Profile"
                            className="w-32 h-32 rounded-full object-cover border-4 border-primary/20 shadow-xl"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                              (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                            }}
                          />
                          {/* Upload Overlay - Shows on hover when image exists */}
                          {isUploadingImage ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
                              <Loader2 className="w-8 h-8 text-white animate-spin" />
                            </div>
                          ) : (
                            <label
                              htmlFor="profile-picture-upload"
                              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                              <div className="text-center text-white">
                                <Camera className="w-6 h-6 mx-auto mb-1" />
                                <span className="text-xs font-medium">Change</span>
                              </div>
                            </label>
                          )}
                        </>
                      ) : (
                        /* No image - Show upload placeholder */
                        <label
                          htmlFor="profile-picture-upload"
                          className="w-32 h-32 rounded-full bg-gradient-to-br from-gray-100 to-gray-50 flex flex-col items-center justify-center border-4 border-dashed border-gray-300 shadow-sm cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
                        >
                          {isUploadingImage ? (
                            <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
                          ) : (
                            <>
                              <Camera className="w-8 h-8 text-gray-400 mb-1" />
                              <span className="text-xs font-medium text-gray-500">Upload Photo</span>
                            </>
                          )}
                        </label>
                      )}
                      <input
                        id="profile-picture-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={isUploadingImage}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            await uploadProfileImage(file);
                          }
                          e.target.value = '';
                        }}
                      />
                    </div>

                    <p className="text-xs text-gray-400 mt-3">JPEG, PNG, WebP • Max 5MB</p>

                    {/* Pending Upload Warning */}
                    {pendingImageUpload && (
                      <div className="flex items-center gap-2 mt-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg w-full">
                        <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                        <p className="text-xs text-amber-700">
                          <span className="font-medium">Click Save to apply!</span>
                        </p>
                      </div>
                    )}

                    {/* Display Name Preview */}
                    <div className="flex items-center justify-center gap-2 mt-4">
                      <h3 className="text-xl font-bold text-gray-900 text-center">
                        {[form.watch('firstName'), form.watch('lastName')].filter(Boolean).join(' ') || 'Your Name'}
                      </h3>
                      {(profileData?.emailVerified || profileData?.phoneVerified) && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex items-center justify-center w-6 h-6 bg-blue-600 rounded-full cursor-default">
                                <CircleCheck className="w-6 h-6 text-white" />
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Account Verified</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </div>

                  {/* Quick Info Preview */}
                  <div className="space-y-3 border-t pt-4 mt-4">
                    {form.watch('email') && (
                      <div className="flex items-start gap-3">
                        <Mail className="w-4 h-4 text-gray-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-gray-700 break-all">{form.watch('email')}</span>
                      </div>
                    )}
                    {profileData?.primaryReligion && (
                      <div className="flex items-center gap-3">
                        <Globe2 className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-700">{profileData.primaryReligion.name}</span>
                      </div>
                    )}
                  </div>
                </Card>
              </div>

              {/* Right Side - Editable Fields */}
              <div className="lg:col-span-2 space-y-6">
                {/* Personal Information */}
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <User className="w-5 h-5 text-primary" />
                      Personal Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-gray-600">First Name *</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter first name"
                                {...field}
                                maxLength={50}
                                className={getInputStyles()}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-gray-600">Last Name *</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter last name"
                                {...field}
                                maxLength={50}
                                className={getInputStyles()}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Contact Information */}
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Mail className="w-5 h-5 text-primary" />
                      Contact Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium text-gray-600">Email</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="your@email.com"
                                {...field}
                                onChange={(e) => handleEmailChange(e.target.value)}
                                className={getInputStyles()}
                              />
                            </FormControl>
                            {profileErrors.email && (
                              <p className="text-xs text-destructive flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                {profileErrors.email}
                              </p>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Profile Image Modal - Hidden for now */}
      {/* <Dialog open={isImageModalOpen} onOpenChange={setIsImageModalOpen}>
        <DialogContent className="max-w-4xl max-h-[95vh] p-0 bg-black/95 border-none">
          <div className="relative flex flex-col items-center justify-center h-full min-h-[70vh]">
            <button
              onClick={() => setIsImageModalOpen(false)}
              className="absolute top-4 right-4 z-50 bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-center w-full h-full p-8">
              {localProfileImageUrl ? (
                <img
                  src={localProfileImageUrl}
                  alt="Profile Picture"
                  className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
                />
              ) : (
                <div className="flex items-center justify-center w-64 h-64 bg-gray-800 rounded-lg">
                  <User className="w-24 h-24 text-gray-500" />
                </div>
              )}
            </div>

            {localProfileImageUrl && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  className="bg-white/90 hover:bg-white text-gray-900"
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = localProfileImageUrl;
                    link.download = 'profile-picture.jpg';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    toast.success('Image downloaded');
                  }}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="bg-white/90 hover:bg-white text-gray-900"
                  onClick={() => {
                    setIsImageModalOpen(false);
                    imageUploaderRef.current?.triggerFileInput();
                  }}
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Change Photo
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (confirm('Are you sure you want to remove your profile picture?')) {
                      form.setValue('profileImageId', null);
                      setLocalProfileImageUrl('');
                      setIsImageModalOpen(false);
                      toast.success('Profile picture removed');
                      window.location.reload();
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Remove
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog> */}

      {/* Hidden ProfileImageUploader - handles file selection, crop, and upload - Hidden for now */}
      {/* <div className="hidden">
        <ProfileImageUploader
          ref={imageUploaderRef}
          mode="profile"
          value={profileImageUrl}
          editMode={true}
          onChange={(file, croppedBlob, uploadResponse) => {
            if (uploadResponse) {
              form.setValue('profileImageId', uploadResponse.imageId);
              toast.success("Profile image updated successfully!");
              // Refresh the page to show the new image
              window.location.reload();
            }
          }}
        />
      </div> */}
    </Form>
  );
};

export default EditProfileForm;