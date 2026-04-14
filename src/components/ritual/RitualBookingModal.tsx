import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar, MapPin, Star, Clock, User, Bell, CreditCard, CheckCircle, Check, Edit, Edit3, Phone, Mail, MessageCircle, Info, GitCompare, Filter, Snowflake, Loader2, Search, Sparkles, IndianRupee } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import EditProfileModal from "@/components/profile/EditProfileModal";
import WhatsAppButton from "@/components/user/WhatsAppButton";
// Static data removed - using API data instead
const SACRED_LOCATIONS: any[] = [];
const HERITAGE_GUIDES: any[] = [];
const RITUAL_SERVICES: any[] = [];
const getLocationById = (_id?: string) => null;
const getRitualById = (_id?: string) => null;
const getGuideById = (_id?: string) => null;
const getRitualsAtLocation = (_locationId?: string) => [];
const getGuidesForRitualAtLocation = (_ritualId?: string, _locationId?: string) => [];
const getLocationsForRitual = (_ritualId?: string) => [];
const getRitualsByGuide = (_guideId?: string) => [];
const getLocationsByGuide = (_guideId?: string) => [];
const getLocationsForRitualByGuide = (_ritualId?: string, _guideId?: string) => [];
const getServiceCategories = (_religion?: string) => [];

// Legacy types - kept for compatibility
type SacredLocation = any;
type HeritageGuide = any;
type RitualService = any;
import { type Religion } from "@/utils/religionData";
import { locationService, Location as ApiLocation, LocationLookupItem } from "@/api/locationService";
import { heritageUserService, HeritageUser } from "@/api/heritageUserService";
import { ritualService, RitualTypeLookup, RitualCategoryLookup, AddonType } from "@/api/ritualService";

type BookingContext = 'ritual' | 'pilgrimage';

interface BookRitualModalProps {
  isOpen: boolean;
  onClose: () => void;
  context?: BookingContext;
  packageId?: string;
  defaultTemple?: string;
  defaultRitual?: string;
  triggerSource?: "dashboard" | "reminder" | "calendar" | "panditCard" | "hero";
  relation?: string;
  deceasedYear?: number;
  prefillRitual?: string;
  preSelectedLocationId?: string;
  preSelectedRitualId?: string;
  preSelectedGuideId?: string;
  userReligion?: Religion;
  preSelectedApiLocationId?: string;
  preSelectedApiGuideId?: string;
  preSelectedApiRitualId?: string;
}

// Default ritual thumbnail with gradient background
const DefaultRitualThumbnail: React.FC<{ name: string; className?: string; iconSize?: string }> = ({
  name,
  className = '',
  iconSize = 'w-4 h-4'
}) => {
  const gradients = [
    'from-orange-400 to-amber-400',
    'from-rose-400 to-pink-400',
    'from-violet-400 to-purple-400',
    'from-amber-400 to-yellow-400',
    'from-emerald-400 to-teal-400',
    'from-sky-400 to-indigo-400',
  ];
  const gradientIndex = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % gradients.length;
  const gradient = gradients[gradientIndex];

  return (
    <div className={`bg-gradient-to-br ${gradient} ${className} flex items-center justify-center`}>
      <Sparkles className={`${iconSize} text-white/90`} />
    </div>
  );
};

// Default avatar for heritage guides
const DefaultGuideAvatar: React.FC<{ name: string; className?: string }> = ({ name, className = '' }) => {
  const initials = name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const colors = [
    'bg-orange-400',
    'bg-amber-400',
    'bg-rose-400',
    'bg-sky-400',
    'bg-emerald-400',
    'bg-violet-400',
  ];
  const colorIndex = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
  const bgColor = colors[colorIndex];

  return (
    <div className={`${bgColor} ${className} flex items-center justify-center text-white font-semibold rounded-full`}>
      {initials}
    </div>
  );
};

// Default location thumbnail
const DefaultLocationThumbnail: React.FC<{ name: string; className?: string }> = ({ name, className = '' }) => {
  const gradients = [
    'from-blue-400 to-cyan-400',
    'from-emerald-400 to-teal-400',
    'from-sky-400 to-indigo-400',
    'from-violet-400 to-purple-400',
  ];
  const gradientIndex = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % gradients.length;
  const gradient = gradients[gradientIndex];

  return (
    <div className={`bg-gradient-to-br ${gradient} ${className} flex items-center justify-center rounded-lg`}>
      <MapPin className="w-4 h-4 text-white/90" />
    </div>
  );
};

const BookRitualModal = ({
  isOpen,
  onClose,
  context = "ritual",
  packageId,
  defaultTemple,
  defaultRitual,
  triggerSource = "dashboard",
  relation,
  deceasedYear,
  prefillRitual,
  preSelectedLocationId,
  preSelectedRitualId,
  preSelectedGuideId,
  userReligion = 'hindu',
  preSelectedApiLocationId,
  preSelectedApiGuideId,
  preSelectedApiRitualId
}: BookRitualModalProps) => {
  const [step, setStep] = useState(1);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());

  const handleImageError = (id: string) => {
    setImageErrors(prev => new Set(prev).add(id));
  };

  const [apiLocations, setApiLocations] = useState<ApiLocation[]>([]);
  const [apiHeritageUsers, setApiHeritageUsers] = useState<HeritageUser[]>([]);
  const [apiRitualTypes, setApiRitualTypes] = useState<RitualTypeLookup[]>([]);
  const [apiRitualCategories, setApiRitualCategories] = useState<RitualCategoryLookup[]>([]);
  const [apiAddonTypes, setApiAddonTypes] = useState<AddonType[]>([]);
  const [isLoadingApiData, setIsLoadingApiData] = useState(false);

  // Location lookup with search
  const [locationLookupItems, setLocationLookupItems] = useState<LocationLookupItem[]>([]);
  const [locationSearchQuery, setLocationSearchQuery] = useState("");
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const locationSearchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Ritual lookup with search
  const [ritualSearchQuery, setRitualSearchQuery] = useState("");
  const [isLoadingRituals, setIsLoadingRituals] = useState(false);
  const [filteredRitualLookup, setFilteredRitualLookup] = useState<RitualTypeLookup[]>([]);
  const ritualSearchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchApiData = useCallback(async () => {
    if (!isOpen) return;
    setIsLoadingApiData(true);
    try {
      const [locationsResponse, usersResponse, ritualTypesResponse, ritualCategoriesResponse, addonTypesResponse] = await Promise.all([
        locationService.getLocations({ size: 100 }),
        heritageUserService.getHeritageUsers({ size: 100 }),
        ritualService.getRitualTypesLookup(),
        ritualService.getRitualCategoriesLookup(),
        ritualService.getAddonTypes({ size: 100, isActive: true })
      ]);

      if (locationsResponse.status === 'SUCCESS' && locationsResponse.data) {
        const activeLocations = locationsResponse.data.filter(loc => loc.isActive);
        setApiLocations(activeLocations);
      }

      if (usersResponse.status === 'SUCCESS' && usersResponse.data) {
        const activeUsers = usersResponse.data.filter(
          user => !user.isDisabled && !user.isDeleted
        );
        // Show all heritage guides regardless of religion filter
        setApiHeritageUsers(activeUsers);
      }

      if (ritualTypesResponse.status === 'SUCCESS' && ritualTypesResponse.data) {
        const activeRitualTypes = ritualTypesResponse.data.filter(rt => rt.isActive);
        setApiRitualTypes(activeRitualTypes);
      }

      if (ritualCategoriesResponse.status === 'SUCCESS' && ritualCategoriesResponse.data) {
        setApiRitualCategories(ritualCategoriesResponse.data);
      }

      if (addonTypesResponse.status === 'SUCCESS' && addonTypesResponse.data) {
        const activeAddonTypes = addonTypesResponse.data.filter(at => at.isActive);
        setApiAddonTypes(activeAddonTypes);
      }
    } catch (error) {
      console.error("Error fetching API data for booking modal:", error);
    } finally {
      setIsLoadingApiData(false);
    }
  }, [isOpen, userReligion]);

  useEffect(() => {
    fetchApiData();
  }, [fetchApiData]);

  // Location search effect with debounce
  useEffect(() => {
    if (locationSearchTimeoutRef.current) {
      clearTimeout(locationSearchTimeoutRef.current);
    }

    locationSearchTimeoutRef.current = setTimeout(async () => {
      setIsLoadingLocations(true);
      try {
        const response = await locationService.lookupLocations({
          page: 0,
          size: 50,
          search: locationSearchQuery.trim() || undefined
        });
        if (response.status === 'SUCCESS' && response.data) {
          setLocationLookupItems(response.data);
        }
      } catch (error) {
        console.error("Error searching locations:", error);
      } finally {
        setIsLoadingLocations(false);
      }
    }, 300);

    return () => {
      if (locationSearchTimeoutRef.current) {
        clearTimeout(locationSearchTimeoutRef.current);
      }
    };
  }, [locationSearchQuery]);

  // Ritual search effect with debounce
  useEffect(() => {
    if (ritualSearchTimeoutRef.current) {
      clearTimeout(ritualSearchTimeoutRef.current);
    }

    ritualSearchTimeoutRef.current = setTimeout(async () => {
      setIsLoadingRituals(true);
      try {
        const response = await ritualService.getRitualTypesLookup({
          page: 0,
          size: 50,
          search: ritualSearchQuery.trim() || undefined
        });
        if (response.status === 'SUCCESS' && response.data) {
          const activeRituals = response.data.filter(rt => rt.isActive);
          setFilteredRitualLookup(activeRituals);
        }
      } catch (error) {
        console.error("Error searching rituals:", error);
      } finally {
        setIsLoadingRituals(false);
      }
    }, 300);

    return () => {
      if (ritualSearchTimeoutRef.current) {
        clearTimeout(ritualSearchTimeoutRef.current);
      }
    };
  }, [ritualSearchQuery]);

  // Load initial location and ritual data
  useEffect(() => {
    if (isOpen) {
      // Fetch initial locations
      locationService.lookupLocations({ page: 0, size: 50 }).then(response => {
        if (response.status === 'SUCCESS' && response.data) {
          setLocationLookupItems(response.data);
        }
      });
      // Initial rituals will be loaded by the existing fetchApiData
    }
  }, [isOpen]);

  // Close location dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('#location-search') && !target.closest('.location-dropdown-list')) {
        setIsLocationDropdownOpen(false);
      }
    };

    if (isLocationDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isLocationDropdownOpen]);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedApiLocationData(null);
      setSelectedApiGuideData(null);
      setSelectedApiRitualData(null);
      setSelectedApiCategoryId("");
      setLocationSearchQuery("");
      setRitualSearchQuery("");
      setIsLocationDropdownOpen(false);
      setFormData({
        bookingFor: "myself",
        beneficiaryName: "",
        beneficiaryPhone: "",
        relationToBeneficiary: "",
        location: preSelectedLocationId || "",
        locationId: preSelectedLocationId || "",
        ritualCategory: "",
        ritualType: prefillRitual || defaultRitual || "",
        ritualId: preSelectedRitualId || "",
        temple: defaultTemple || "",
        occasion: "",
        preferredDate: "",
        timePreference: "morning",
        selectedPandit: preSelectedGuideId || "",
        selectedGuideId: preSelectedGuideId || "",
        services: [],
        specialInstructions: "",
        reminderOptions: {
          email: true,
          sms: false,
          calendar: true
        },
        languagePreference: "hindi",
        numberOfParticipants: 1,
        panditGenderPreference: "any",
        deliveryMode: "in-person",
        venue: "",
        venueId: "",
        mobileNumber: "",
        emailAddress: "",
        confirmationConsent: false,
        travelDetails: {
          pickupCity: "",
          numberOfGuests: 1,
          arrivalDate: ""
        },
        selectedAddOns: [],
        selectedApiLocationId: preSelectedApiLocationId || "",
        selectedApiGuideId: preSelectedApiGuideId || "",
      });
    }
  }, [isOpen, preSelectedLocationId, preSelectedRitualId, preSelectedGuideId, preSelectedApiLocationId, preSelectedApiGuideId, prefillRitual, defaultRitual, defaultTemple]);

  const [formData, setFormData] = useState({
    bookingFor: "myself", // "myself" or "others"
    beneficiaryName: "",
    beneficiaryPhone: "",
    relationToBeneficiary: "",
    location: preSelectedLocationId || "",
    locationId: preSelectedLocationId || "",
    ritualCategory: "",
    ritualType: prefillRitual || defaultRitual || "",
    ritualId: preSelectedRitualId || "",
    temple: defaultTemple || "",
    occasion: "",
    preferredDate: "",
    timePreference: "morning",
    selectedPandit: preSelectedGuideId || "",
    selectedGuideId: preSelectedGuideId || "",
    services: [] as string[],
    specialInstructions: "",
    reminderOptions: {
      email: true,
      sms: false,
      calendar: true
    },
    languagePreference: "hindi",
    numberOfParticipants: 1,
    panditGenderPreference: "any",
    deliveryMode: "in-person",
    venue: "",
    venueId: "",
    mobileNumber: "",
    emailAddress: "",
    confirmationConsent: false,
    travelDetails: {
      pickupCity: "",
      numberOfGuests: 1,
      arrivalDate: ""
    },
    selectedAddOns: [] as string[],
    selectedApiLocationId: preSelectedApiLocationId || "",
    selectedApiGuideId: preSelectedApiGuideId || "",
  });

  const [selectedApiLocationData, setSelectedApiLocationData] = useState<ApiLocation | null>(null);
  const [selectedApiGuideData, setSelectedApiGuideData] = useState<HeritageUser | null>(null);
  const [selectedApiRitualData, setSelectedApiRitualData] = useState<RitualTypeLookup | null>(null);
  const [selectedApiCategoryId, setSelectedApiCategoryId] = useState<string>("");

  useEffect(() => {
    if (preSelectedApiLocationId && apiLocations.length > 0) {
      const location = apiLocations.find(loc => loc.id === preSelectedApiLocationId);
      if (location) {
        setSelectedApiLocationData(location);
        setFormData(prev => ({ ...prev, selectedApiLocationId: preSelectedApiLocationId }));
      }
    }
  }, [preSelectedApiLocationId, apiLocations]);

  useEffect(() => {
    if (preSelectedApiGuideId && apiHeritageUsers.length > 0) {
      const guide = apiHeritageUsers.find(u => u.id === preSelectedApiGuideId);
      if (guide) {
        setSelectedApiGuideData(guide);
        setFormData(prev => ({ ...prev, selectedApiGuideId: preSelectedApiGuideId }));
      }
    }
  }, [preSelectedApiGuideId, apiHeritageUsers]);

  useEffect(() => {
    if (preSelectedApiRitualId && apiRitualTypes.length > 0) {
      const ritual = apiRitualTypes.find(r => r.id === preSelectedApiRitualId);
      if (ritual) {
        setSelectedApiRitualData(ritual);
      }
    }
  }, [preSelectedApiRitualId, apiRitualTypes]);

  const preSelectedLocation = useMemo(() =>
    preSelectedLocationId ? getLocationById(preSelectedLocationId) : undefined,
    [preSelectedLocationId]
  );
  const preSelectedRitual = useMemo(() =>
    preSelectedRitualId ? getRitualById(preSelectedRitualId) : undefined,
    [preSelectedRitualId]
  );
  const preSelectedGuide = useMemo(() =>
    preSelectedGuideId ? getGuideById(preSelectedGuideId) : undefined,
    [preSelectedGuideId]
  );

  const availableRituals = useMemo(() => {
    if (formData.selectedGuideId && !formData.locationId) {
      return getRitualsByGuide(formData.selectedGuideId);
    }
    if (formData.locationId) {
      return getRitualsAtLocation(formData.locationId);
    }
    return RITUAL_SERVICES.filter(service =>
      service.religion === userReligion || service.religion === 'universal'
    );
  }, [formData.locationId, formData.selectedGuideId, userReligion]);

  const availableLocations = useMemo(() => {
    if (formData.selectedGuideId && formData.ritualId) {
      return getLocationsForRitualByGuide(formData.ritualId, formData.selectedGuideId);
    }
    if (formData.ritualId) {
      return getLocationsForRitual(formData.ritualId);
    }
    if (formData.selectedGuideId) {
      return getLocationsByGuide(formData.selectedGuideId);
    }
    return SACRED_LOCATIONS.filter(loc =>
      loc.religion === userReligion || loc.religion === 'universal'
    );
  }, [formData.ritualId, formData.selectedGuideId, userReligion]);

  const availableGuides = useMemo(() => {
    if (formData.ritualId && formData.locationId) {
      return getGuidesForRitualAtLocation(formData.ritualId, formData.locationId);
    }
    return HERITAGE_GUIDES.filter(guide =>
      guide.religion === userReligion || guide.religion === 'universal'
    );
  }, [formData.ritualId, formData.locationId, userReligion]);

  const selectedGuide = useMemo(() =>
    formData.selectedGuideId ? getGuideById(formData.selectedGuideId) : undefined,
    [formData.selectedGuideId]
  );

  const selectedLocation = useMemo(() =>
    formData.locationId ? getLocationById(formData.locationId) : undefined,
    [formData.locationId]
  );

  const selectedRitualService = useMemo(() =>
    formData.ritualId ? getRitualById(formData.ritualId) : undefined,
    [formData.ritualId]
  );

  const filteredApiRitualTypes = useMemo(() => {
    if (!selectedApiCategoryId) {
      return apiRitualTypes;
    }
    return apiRitualTypes.filter(rt => {
      const category = apiRitualCategories.find(c => c.name === rt.categoryName);
      return category?.id === selectedApiCategoryId;
    });
  }, [apiRitualTypes, apiRitualCategories, selectedApiCategoryId]);

  const getApiRitualById = useCallback((id: string): RitualTypeLookup | undefined => {
    return apiRitualTypes.find(rt => rt.id === id);
  }, [apiRitualTypes]);

  useEffect(() => {
    if (preSelectedLocationId || preSelectedRitualId || preSelectedGuideId) {
      setFormData(prev => {
        const updates: any = { ...prev };

        if (preSelectedLocationId && preSelectedLocation) {
          updates.locationId = preSelectedLocationId;
          updates.location = preSelectedLocation.city;
        }

        if (preSelectedRitualId && preSelectedRitual) {
          updates.ritualId = preSelectedRitualId;
          updates.ritualType = preSelectedRitual.name;
          updates.ritualCategory = preSelectedRitual.category;
        }

        if (preSelectedGuideId && preSelectedGuide) {
          updates.selectedGuideId = preSelectedGuideId;
          updates.selectedPandit = preSelectedGuideId;
        }

        return updates;
      });
    }
  }, [preSelectedLocationId, preSelectedRitualId, preSelectedGuideId, preSelectedLocation, preSelectedRitual, preSelectedGuide]);

  const [userLocation] = useState({
    state: "Bihar",
    district: "Gaya",
    village: "Manpur"
  });

  const pricingBrackets = {
    "1-5": { multiplier: 1, label: "1-5 people" },
    "6-10": { multiplier: 1.3, label: "6-10 people" },
    "11-15": { multiplier: 1.6, label: "11-15 people" },
    "16-20": { multiplier: 2, label: "16-20 people" }
  };

  const [selectedPandits, setSelectedPandits] = useState<number[]>([]);
  const [panditFilters, setPanditFilters] = useState({
    language: "all",
    specialty: "all",
    rating: 0,
    availability: true
  });

  const [guideSearchQuery, setGuideSearchQuery] = useState("");
  const [guideFilters, setGuideFilters] = useState({
    religion: "all",
    experience: "all",
    availability: false
  });

  useEffect(() => {
    if (isOpen) {
      setGuideSearchQuery("");
      setGuideFilters({ religion: "all", experience: "all", availability: false });
    }
  }, [isOpen]);

  const availableReligions = useMemo(() => {
    const religions = apiHeritageUsers
      .map(g => g.religion)
      .filter((r): r is string => !!r && r !== 'None');
    return [...new Set(religions)].sort();
  }, [apiHeritageUsers]);

  const filteredApiHeritageUsers = useMemo(() => {
    let filtered = apiHeritageUsers;

    if (guideSearchQuery.trim()) {
      const query = guideSearchQuery.toLowerCase();
      filtered = filtered.filter(guide =>
        guide.name.toLowerCase().includes(query) ||
        guide.email?.toLowerCase().includes(query) ||
        guide.religion?.toLowerCase().includes(query)
      );
    }

    if (guideFilters.religion !== "all") {
      filtered = filtered.filter(guide => guide.religion === guideFilters.religion);
    }

    if (guideFilters.experience !== "all") {
      const minYears = parseInt(guideFilters.experience);
      filtered = filtered.filter(guide =>
        guide.totalExperienceYears && guide.totalExperienceYears >= minYears
      );
    }

    if (guideFilters.availability) {
      filtered = filtered.filter(guide => guide.isWorking);
    }

    return filtered;
  }, [apiHeritageUsers, guideSearchQuery, guideFilters]);

  const pandits = [
    {
      id: 1,
      name: "Pandit Rajendra Sharma",
      lineage: "Traditional Brahmin Scholar",
      rating: 4.9,
      ritualsCount: 450,
      experience: "25 years",
      specialties: ["Shraddh", "Tripindi", "Pitra Paksha"],
      languages: ["Hindi", "Sanskrit", "English"],
      price: "₹2,500",
      availability: {
        [formData.preferredDate]: ["morning", "afternoon"]
      },
      responseTime: "Within 2 hours",
      communicationMethods: ["whatsapp", "phone", "email"],
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"
    },
    {
      id: 2,
      name: "Acharya Vishnu Das",
      lineage: "Vedic Scripture Expert", 
      rating: 4.8,
      ritualsCount: 320,
      experience: "18 years",
      specialties: ["Pitru Dosh Nivaran", "Mahalaya", "Gaya Shraddh"],
      languages: ["Hindi", "Sanskrit", "Bengali"],
      price: "₹3,000",
      availability: {
        [formData.preferredDate]: ["morning", "evening"]
      },
      responseTime: "Within 1 hour",
      communicationMethods: ["whatsapp", "phone"],
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face"
    },
    {
      id: 3,
      name: "Pandit Suresh Mishra",
      lineage: "Gaya Temple Specialist",
      rating: 4.7,
      ritualsCount: 280,
      experience: "22 years",
      specialties: ["Gaya Shraddh", "Narayan Bali", "Ancestral Rituals"],
      languages: ["Hindi", "Sanskrit", "Bhojpuri"],
      price: "₹2,800",
      availability: {
        [formData.preferredDate]: ["afternoon", "evening"]
      },
      responseTime: "Within 3 hours",
      communicationMethods: ["phone", "email"],
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face"
    }
  ];

  // Helper function to get addon type by ID
  const getAddonTypeById = useCallback((id: string): AddonType | undefined => {
    return apiAddonTypes.find(addon => addon.id === id);
  }, [apiAddonTypes]);

  const getPricingBracket = (participants: number) => {
    if (participants <= 5) return "1-5";
    if (participants <= 10) return "6-10";
    if (participants <= 15) return "11-15";
    return "16-20";
  };

  const calculateTotal = () => {
    const apiRitual = selectedApiRitualData;
    const staticRitual = formData.ritualId ? getRitualById(formData.ritualId) : null;
    const basePrice = apiRitual?.baseCost || staticRitual?.price || 2500;

    const bracket = getPricingBracket(formData.numberOfParticipants);
    const multiplier = pricingBrackets[bracket as keyof typeof pricingBrackets].multiplier;
    let total = basePrice * multiplier;

    formData.services.forEach(serviceId => {
      const addon = getAddonTypeById(serviceId);
      if (addon) total += addon.baseCost;
    });

    if (formData.deliveryMode === "virtual") {
      total = Math.round(total * 0.7);
    }

    return total;
  };

  const isPanditAvailable = (pandit: any, date: string, time: string) => {
    return pandit.availability[date]?.includes(time) || false;
  };

  const getFilteredPandits = () => {
    return pandits.filter(pandit => {
      if (panditFilters.language !== "all" && !pandit.languages.includes(panditFilters.language)) return false;
      if (panditFilters.specialty !== "all" && !pandit.specialties.includes(panditFilters.specialty)) return false;
      if (panditFilters.rating && pandit.rating < panditFilters.rating) return false;
      if (panditFilters.availability && !isPanditAvailable(pandit, formData.preferredDate, formData.timePreference)) return false;
      return true;
    });
  };

  const getDefaultDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 3);
    return date.toISOString().split('T')[0];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="modal-content w-[95vw] sm:w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white p-3 sm:p-4">
        <DialogHeader className="border-b border-border/30 pb-2 sm:pb-3 bg-white -mx-3 sm:-mx-4 -mt-3 sm:-mt-4 px-3 sm:px-4 pt-3 sm:pt-4 rounded-t-lg">
          <DialogTitle className="card-heading text-base sm:text-lg text-primary flex items-center gap-1.5">
           <Snowflake className="w-4 h-4 sm:w-5 sm:h-5" />Book a Ritual for Your Family
          </DialogTitle>
          <p className="text-xs text-muted-foreground">
            Choose a ritual, select your Pandit and schedule it with ease.
          </p>
        </DialogHeader>

        <div className="space-y-4 bg-white">
          {/* Progress Steps - Enhanced Stepper */}
          <div className="flex items-center justify-center py-5 px-4">
            {[
              { num: 1, label: 'Ritual Selection' },
              { num: 2, label: 'Pandit & Services' },
              { num: 3, label: 'Review & Confirm' }
            ].map((stepInfo, index) => (
              <div key={stepInfo.num} className="flex items-center">
                <div className="flex flex-col items-center">
                  {/* Step Circle */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                    step === stepInfo.num
                      ? 'bg-orange-500 text-white border-2 border-orange-500 shadow-md'
                      : step > stepInfo.num
                        ? 'bg-white text-gray-400 border-2 border-gray-300'
                        : 'bg-white text-gray-400 border-2 border-gray-300'
                  }`}>
                    {step > stepInfo.num ? (
                      <Check className="w-5 h-5 text-gray-500" />
                    ) : (
                      stepInfo.num
                    )}
                  </div>
                  {/* Step Label */}
                  <span className={`text-xs mt-2 text-center font-medium whitespace-nowrap ${
                    step === stepInfo.num
                      ? 'text-orange-600'
                      : step > stepInfo.num
                        ? 'text-gray-600'
                        : 'text-gray-500'
                  }`}>
                    {stepInfo.label}
                  </span>
                </div>
                {/* Connector Line */}
                {index < 2 && (
                  <div className={`h-0.5 w-24 sm:w-32 mx-3 rounded-full transition-all duration-300 ${
                    step > stepInfo.num ? 'bg-gray-300' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>

          {/* Step 1: Ritual Selection */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="bg-white rounded-lg p-3 sm:p-4 space-y-4">
                <h3 className="text-sm sm:text-base font-semibold">Ritual Selection</h3>

                {/* Selected Ritual Details Card */}
                {selectedApiRitualData && (
                  <Card className="p-3 bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {(selectedApiRitualData.imageUrl || selectedApiRitualData.thumbnailUrl) && !imageErrors.has(`ritual-${selectedApiRitualData.id}`) ? (
                          <img
                            src={selectedApiRitualData.thumbnailUrl || selectedApiRitualData.imageUrl}
                            alt={selectedApiRitualData.name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-orange-200"
                            onError={() => handleImageError(`ritual-${selectedApiRitualData.id}`)}
                          />
                        ) : (
                          <DefaultRitualThumbnail
                            name={selectedApiRitualData.name}
                            className="w-10 h-10 rounded-full"
                            iconSize="w-4 h-4"
                          />
                        )}
                        <div>
                          <p className="text-xs font-semibold text-orange-900">
                            {selectedApiRitualData.name}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] text-orange-700">
                            <span>{selectedApiRitualData.categoryName}</span>
                            <span>•</span>
                            <span>₹{selectedApiRitualData.baseCost?.toLocaleString()}</span>
                            {selectedApiRitualData.durationHours && (
                              <>
                                <span>•</span>
                                <span>{selectedApiRitualData.durationHours} hrs</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-0.5">
                        <Badge className="bg-orange-100 text-orange-700 border-0 text-[10px] px-1.5 py-0.5">
                          Selected Ritual
                        </Badge>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedApiRitualData(null);
                            setFormData(prev => ({
                              ...prev,
                              ritualId: "",
                              ritualType: "",
                              ritualCategory: ""
                            }));
                          }}
                          className="text-[10px] text-orange-600 hover:text-orange-800 underline"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Pre-selected API Location Card */}
                {selectedApiLocationData && (
                  <Card className="p-3 bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                          <MapPin className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-blue-900">
                            {selectedApiLocationData.name}
                          </p>
                          <p className="text-[10px] text-blue-700">
                            {selectedApiLocationData.districtName && `${selectedApiLocationData.districtName}, `}
                            {selectedApiLocationData.stateName}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-0.5">
                        <Badge className="bg-blue-100 text-blue-700 border-0 text-[10px] px-1.5 py-0.5">
                          Selected Location
                        </Badge>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedApiLocationData(null);
                            setFormData(prev => ({ ...prev, selectedApiLocationId: "" }));
                          }}
                          className="text-[10px] text-blue-600 hover:text-blue-800 underline"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-blue-600 mt-1.5">
                      Now select a ritual and guide for this location
                    </p>
                  </Card>
                )}

                {/* Pre-selected API Heritage Guide Card */}
                {selectedApiGuideData && (
                  <Card className="p-3 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          {selectedApiGuideData.profilePicPresignedUrl && !imageErrors.has(`guide-${selectedApiGuideData.id}`) ? (
                            <img
                              src={selectedApiGuideData.profilePicPresignedUrl}
                              alt={selectedApiGuideData.name}
                              className="w-9 h-9 rounded-full object-cover border-2 border-amber-200"
                              onError={() => handleImageError(`guide-${selectedApiGuideData.id}`)}
                            />
                          ) : (
                            <DefaultGuideAvatar name={selectedApiGuideData.name} className="w-9 h-9 text-xs" />
                          )}
                          {selectedApiGuideData.isWorking && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-amber-900">
                            {selectedApiGuideData.title ? `${selectedApiGuideData.title} ` : ''}{selectedApiGuideData.name}
                          </p>
                          <div className="flex items-center gap-1.5 text-[10px] text-amber-700">
                            {selectedApiGuideData.religion && selectedApiGuideData.religion !== 'None' && (
                              <>
                                <span>{selectedApiGuideData.religion}</span>
                                <span>•</span>
                              </>
                            )}
                            {selectedApiGuideData.totalExperienceYears && (
                              <span>{selectedApiGuideData.totalExperienceYears} years exp</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-0.5">
                        <Badge className="bg-amber-100 text-amber-700 border-0 text-[10px] px-1.5 py-0.5">
                          Selected Guide
                        </Badge>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedApiGuideData(null);
                            setFormData(prev => ({ ...prev, selectedApiGuideId: "" }));
                          }}
                          className="text-[10px] text-amber-600 hover:text-amber-800 underline"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-amber-600 mt-1.5">
                      Now select a ritual and location for this guide
                    </p>
                  </Card>
                )}

                {/* Pre-selected Heritage Guide Card (Static Data) - Shows when guide is selected first */}
                {selectedGuide && !selectedApiGuideData && (
                  <Card className="p-3 bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <img
                            src={selectedGuide.photo}
                            alt={selectedGuide.name}
                            className="w-9 h-9 rounded-full object-cover border-2 border-purple-200"
                          />
                          {selectedGuide.isAvailable && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-purple-900">
                            {selectedGuide.title} {selectedGuide.name}
                          </p>
                          <div className="flex items-center gap-1.5 text-[10px] text-purple-700">
                            <span className="flex items-center gap-0.5">
                              <Star className="w-2.5 h-2.5 text-yellow-500 fill-yellow-500" />
                              {selectedGuide.rating}
                            </span>
                            <span>•</span>
                            <span>{selectedGuide.experience}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-0.5">
                        <Badge className="bg-purple-100 text-purple-700 border-0 text-[10px] px-1.5 py-0.5">
                          Selected Guide
                        </Badge>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            selectedGuideId: "",
                            selectedPandit: ""
                          }))}
                          className="text-[10px] text-purple-600 hover:text-purple-800 underline"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-purple-600 mt-1.5">
                      Now select a ritual and location for this guide
                    </p>
                  </Card>
                )}

                {/* Pre-selected Ritual Card */}
                {preSelectedRitual && (
                  <Card className="p-3 bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-orange-100 flex items-center justify-center text-lg">
                          {preSelectedRitual.icon || '🙏'}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-orange-900">
                            {preSelectedRitual.name}
                          </p>
                          <p className="text-[10px] text-orange-700">
                            {preSelectedRitual.category} • ₹{preSelectedRitual.price}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-0.5">
                        <Badge className="bg-orange-100 text-orange-700 border-0 text-[10px] px-1.5 py-0.5">
                          Selected Ritual
                        </Badge>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            ritualId: "",
                            ritualType: "",
                            ritualCategory: ""
                          }))}
                          className="text-[10px] text-orange-600 hover:text-orange-800 underline"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-orange-600 mt-1.5">
                      Now select a location and guide for this ritual
                    </p>
                  </Card>
                )}

                {/* Pre-selected Location Card (Static Data) */}
                {preSelectedLocation && !selectedApiLocationData && (
                  <Card className="p-3 bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                          <MapPin className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-emerald-900">
                            {preSelectedLocation.name}
                          </p>
                          <p className="text-[10px] text-emerald-700">
                            {preSelectedLocation.city}, {preSelectedLocation.state}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-0.5">
                        <Badge className="bg-emerald-100 text-emerald-700 border-0 text-[10px] px-1.5 py-0.5">
                          Selected Location
                        </Badge>
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            locationId: "",
                            location: "",
                            venue: "",
                            venueId: ""
                          }))}
                          className="text-[10px] text-emerald-600 hover:text-emerald-800 underline"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-emerald-600 mt-1.5">
                      Now select a ritual and guide for this location
                    </p>
                  </Card>
                )}

              {/* Booking For Section */}
              <Card className="p-4 bg-white border-gray-200 rounded-xl">
                <div className="space-y-4">
                  <Label className="text-sm font-medium text-gray-900">Who are you booking this ritual for? *</Label>
                  <RadioGroup
                    value={formData.bookingFor}
                    onValueChange={(value) => setFormData({...formData, bookingFor: value})}
                    className="flex gap-6"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="myself" id="myself" className="h-5 w-5 border-orange-300 text-orange-500" />
                      <Label htmlFor="myself" className="text-sm cursor-pointer">For Myself</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="others" id="others" className="h-5 w-5 border-orange-300 text-orange-500" />
                      <Label htmlFor="others" className="text-sm cursor-pointer">For Someone Else</Label>
                    </div>
                  </RadioGroup>

                  {/* Additional fields when booking for others */}
                  {formData.bookingFor === "others" && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 p-4 border border-gray-200 rounded-xl bg-gray-50">
                      <div className="space-y-2">
                        <Label htmlFor="beneficiaryName" className="text-sm font-medium">Beneficiary Name *</Label>
                        <Input
                          id="beneficiaryName"
                          placeholder="Enter full name"
                          value={formData.beneficiaryName}
                          onChange={(e) => setFormData({...formData, beneficiaryName: e.target.value})}
                          className="h-11 text-sm rounded-lg"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="beneficiaryPhone" className="text-sm font-medium">Beneficiary Phone *</Label>
                        <Input
                          id="beneficiaryPhone"
                          placeholder="Enter phone number"
                          value={formData.beneficiaryPhone}
                          onChange={(e) => setFormData({...formData, beneficiaryPhone: e.target.value})}
                          className="h-11 text-sm rounded-lg"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="relationToBeneficiary" className="text-sm font-medium">Your Relation to Them *</Label>
                        <Select
                          value={formData.relationToBeneficiary}
                          onValueChange={(value) => setFormData({...formData, relationToBeneficiary: value})}
                        >
                          <SelectTrigger className="h-11 text-sm rounded-lg">
                            <SelectValue placeholder="Select relation" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="spouse" className="text-sm">Spouse</SelectItem>
                            <SelectItem value="parent" className="text-sm">Parent</SelectItem>
                            <SelectItem value="child" className="text-sm">Child</SelectItem>
                            <SelectItem value="sibling" className="text-sm">Sibling</SelectItem>
                            <SelectItem value="grandparent" className="text-sm">Grandparent</SelectItem>
                            <SelectItem value="grandchild" className="text-sm">Grandchild</SelectItem>
                            <SelectItem value="uncle-aunt" className="text-sm">Uncle/Aunt</SelectItem>
                            <SelectItem value="cousin" className="text-sm">Cousin</SelectItem>
                            <SelectItem value="friend" className="text-sm">Friend</SelectItem>
                            <SelectItem value="other" className="text-sm">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Preferred Date - First field */}
                <div className="space-y-2">
                  <Label htmlFor="preferredDate" className="text-sm font-medium">Preferred Date *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                    <Input
                      id="preferredDate"
                      type="date"
                      value={formData.preferredDate || getDefaultDate()}
                      onChange={(e) => setFormData({...formData, preferredDate: e.target.value})}
                      className="h-11 text-sm rounded-lg pl-9"
                    />
                  </div>
                  {formData.preferredDate && (
                    <p className="text-xs text-gray-500">
                      {new Date(formData.preferredDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-').toLowerCase()}
                    </p>
                  )}
                </div>

                {/* Location combobox with inline search - API Based */}
                {!selectedApiLocationData && (
                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-sm font-medium">Location *</Label>
                    <div className="relative">
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                        <Input
                          id="location-search"
                          placeholder="Search and select location..."
                          value={formData.location ? formData.location : locationSearchQuery}
                          onChange={(e) => {
                            setLocationSearchQuery(e.target.value);
                            if (formData.location) {
                              // Clear selection when user starts typing
                              setFormData({
                                ...formData,
                                selectedApiLocationId: "",
                                locationId: "",
                                location: "",
                                venue: "",
                                venueId: "",
                              });
                            }
                            setIsLocationDropdownOpen(true);
                          }}
                          onClick={() => setIsLocationDropdownOpen(true)}
                          className={`h-11 text-sm rounded-lg pl-9 pr-8 cursor-pointer ${isLocationDropdownOpen ? 'ring-2 ring-orange-500 border-orange-500' : ''}`}
                          readOnly={!!formData.location}
                        />
                        {(formData.location || locationSearchQuery) && (
                          <button
                            type="button"
                            onClick={() => {
                              setLocationSearchQuery("");
                              setFormData({
                                ...formData,
                                selectedApiLocationId: "",
                                locationId: "",
                                location: "",
                                venue: "",
                                venueId: "",
                              });
                              setIsLocationDropdownOpen(true);
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-lg font-light"
                          >
                            ×
                          </button>
                        )}
                      </div>
                      {/* Dropdown list */}
                      {isLocationDropdownOpen && (
                        <div
                          className="location-dropdown-list absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl max-h-[200px] overflow-y-auto"
                          style={{ zIndex: 9999 }}
                        >
                          {isLoadingApiData && apiLocations.length === 0 ? (
                            <div className="flex items-center justify-center py-4">
                              <Loader2 className="w-4 h-4 animate-spin text-orange-500 mr-2" />
                              <span className="text-sm text-gray-500">Loading locations...</span>
                            </div>
                          ) : apiLocations.filter(loc =>
                              !locationSearchQuery.trim() ||
                              loc.name.toLowerCase().includes(locationSearchQuery.toLowerCase()) ||
                              loc.districtName?.toLowerCase().includes(locationSearchQuery.toLowerCase()) ||
                              loc.stateName?.toLowerCase().includes(locationSearchQuery.toLowerCase())
                            ).length === 0 ? (
                            <div className="py-4 text-center text-sm text-gray-400">
                              {locationSearchQuery ? "No locations found" : "No locations available"}
                            </div>
                          ) : (
                            apiLocations
                              .filter(loc =>
                                !locationSearchQuery.trim() ||
                                loc.name.toLowerCase().includes(locationSearchQuery.toLowerCase()) ||
                                loc.districtName?.toLowerCase().includes(locationSearchQuery.toLowerCase()) ||
                                loc.stateName?.toLowerCase().includes(locationSearchQuery.toLowerCase())
                              )
                              .map((location) => (
                              <div
                                key={location.id}
                                onClick={() => {
                                  setFormData({
                                    ...formData,
                                    selectedApiLocationId: location.id,
                                    locationId: location.id,
                                    location: location.name,
                                    venue: location.venue || "",
                                    venueId: location.id,
                                    selectedGuideId: "",
                                    selectedPandit: ""
                                  });
                                  setLocationSearchQuery("");
                                  setIsLocationDropdownOpen(false);
                                }}
                                className="flex items-center gap-3 px-3 py-2.5 hover:bg-orange-50 cursor-pointer transition-colors border-b border-gray-50 last:border-b-0"
                              >
                                <MapPin className="h-4 w-4 text-orange-500 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <span className="text-sm text-gray-700 block truncate">{location.name}</span>
                                </div>
                                {(location.districtName || location.stateName) && (
                                  <span className="text-xs text-gray-400 flex-shrink-0">
                                    {location.districtName || location.stateName}
                                  </span>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                    {preSelectedLocation && formData.locationId === preSelectedLocationId && (
                      <p className="text-xs text-green-600">Pre-selected: {preSelectedLocation.name}</p>
                    )}
                  </div>
                )}

                {/* Ritual Category Filter */}
                <div className="space-y-2">
                  <Label htmlFor="ritualCategory" className="text-sm font-medium">Ritual Category</Label>
                  <Select
                    value={selectedApiCategoryId}
                    onValueChange={(value) => {
                      setSelectedApiCategoryId(value === "all" ? "" : value);
                      if (selectedApiRitualData) {
                        const category = apiRitualCategories.find(c => c.id === value);
                        if (category && selectedApiRitualData.categoryName !== category.name) {
                          setSelectedApiRitualData(null);
                          setFormData(prev => ({
                            ...prev,
                            ritualId: "",
                            ritualType: "",
                            ritualCategory: ""
                          }));
                        }
                      }
                    }}
                  >
                    <SelectTrigger className="h-11 text-sm rounded-lg">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" className="text-sm">All Categories</SelectItem>
                      {apiRitualCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id} className="text-sm">
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Ritual Type Selection - API Based with Search */}
                <div className="space-y-2">
                  <Label htmlFor="ritualType" className="text-sm font-medium">Select Ritual *</Label>
                  {isLoadingApiData && apiRitualTypes.length === 0 ? (
                    <div className="flex items-center justify-center h-11 bg-gray-50 rounded-lg border">
                      <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                      <span className="ml-2 text-sm text-gray-500">Loading rituals...</span>
                    </div>
                  ) : (
                    <Select
                      value={selectedApiRitualData?.id || ""}
                      onValueChange={(value) => {
                        // Look in both filtered results and main list
                        const apiRitual = filteredRitualLookup.find(r => r.id === value) ||
                                         filteredApiRitualTypes.find(r => r.id === value) ||
                                         apiRitualTypes.find(r => r.id === value);
                        if (apiRitual) {
                          setSelectedApiRitualData(apiRitual);
                          setFormData({
                            ...formData,
                            ritualId: value,
                            ritualType: apiRitual.name,
                            ritualCategory: apiRitual.categoryName,
                          });
                        }
                      }}
                    >
                      <SelectTrigger className="h-11 text-sm rounded-lg">
                        <SelectValue placeholder="Select a ritual to book" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {/* Search input inside dropdown */}
                        <div className="px-2 pb-2 pt-1 sticky top-0 bg-white z-10 border-b">
                          <div className="relative">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                              placeholder="Search rituals..."
                              value={ritualSearchQuery}
                              onChange={(e) => setRitualSearchQuery(e.target.value)}
                              className="h-9 pl-8 text-sm"
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => e.stopPropagation()}
                            />
                          </div>
                        </div>
                        {isLoadingRituals ? (
                          <div className="flex items-center justify-center py-4">
                            <Loader2 className="w-4 h-4 animate-spin text-orange-500 mr-2" />
                            <span className="text-sm text-gray-500">Searching...</span>
                          </div>
                        ) : (
                          <>
                            {/* Show search results if searching, otherwise show category filtered results */}
                            {(ritualSearchQuery.trim() ? filteredRitualLookup : filteredApiRitualTypes).length === 0 ? (
                              <div className="py-4 text-center text-sm text-gray-400">
                                {ritualSearchQuery ? "No rituals found" : "No rituals available"}
                              </div>
                            ) : (
                              (ritualSearchQuery.trim() ? filteredRitualLookup : filteredApiRitualTypes).map((ritual) => (
                                <SelectItem key={ritual.id} value={ritual.id} className="text-sm">
                                  <div className="flex items-center justify-between gap-2 w-full">
                                    <div className="flex items-center gap-2">
                                      {ritual.thumbnailUrl && !imageErrors.has(`ritual-select-${ritual.id}`) ? (
                                        <img
                                          src={ritual.thumbnailUrl}
                                          alt={ritual.name}
                                          className="w-6 h-6 rounded-full object-cover flex-shrink-0"
                                          onError={() => handleImageError(`ritual-select-${ritual.id}`)}
                                        />
                                      ) : (
                                        <DefaultRitualThumbnail name={ritual.name} className="w-6 h-6 rounded-full flex-shrink-0" iconSize="w-3 h-3" />
                                      )}
                                      <span className="truncate">{ritual.name}</span>
                                    </div>
                                    <span className="text-xs text-gray-500 flex-shrink-0">₹{ritual.baseCost}</span>
                                  </div>
                                </SelectItem>
                              ))
                            )}
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  )}
                  {preSelectedRitual && formData.ritualId === preSelectedRitualId && (
                    <p className="text-xs text-green-600">Pre-selected: {preSelectedRitual.name}</p>
                  )}
                </div>


                <div className="space-y-2">
                  <Label htmlFor="occasion" className="text-sm font-medium">Occasion</Label>
                  <Input
                    id="occasion"
                    placeholder="e.g., Father's Punyatithi"
                    value={formData.occasion}
                    onChange={(e) => setFormData({...formData, occasion: e.target.value})}
                    className="h-11 text-sm rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Time Preference</Label>
                  <RadioGroup
                    value={formData.timePreference}
                    onValueChange={(value) => setFormData({...formData, timePreference: value})}
                    className="flex gap-4 pt-1"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="morning" id="morning" className="h-4 w-4" />
                      <Label htmlFor="morning" className="text-sm cursor-pointer">Morning</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="afternoon" id="afternoon" className="h-4 w-4" />
                      <Label htmlFor="afternoon" className="text-sm cursor-pointer">Afternoon</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="evening" id="evening" className="h-4 w-4" />
                      <Label htmlFor="evening" className="text-sm cursor-pointer">Evening</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="languagePreference" className="text-sm font-medium">Language Preference</Label>
                  <Select
                    value={formData.languagePreference}
                    onValueChange={(value) => setFormData({...formData, languagePreference: value})}
                  >
                    <SelectTrigger className="h-11 text-sm rounded-lg">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hindi" className="text-sm">Hindi</SelectItem>
                      <SelectItem value="sanskrit" className="text-sm">Sanskrit</SelectItem>
                      <SelectItem value="tamil" className="text-sm">Tamil</SelectItem>
                      <SelectItem value="telugu" className="text-sm">Telugu</SelectItem>
                      <SelectItem value="bengali" className="text-sm">Bengali</SelectItem>
                      <SelectItem value="gujarati" className="text-sm">Gujarati</SelectItem>
                      <SelectItem value="marathi" className="text-sm">Marathi</SelectItem>
                      <SelectItem value="punjabi" className="text-sm">Punjabi</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="numberOfParticipants" className="text-sm font-medium">Number of Participants</Label>
                  <Select
                    value={formData.numberOfParticipants.toString()}
                    onValueChange={(value) => setFormData({...formData, numberOfParticipants: parseInt(value)})}
                  >
                    <SelectTrigger className="h-11 text-sm rounded-lg">
                      <SelectValue placeholder="Select participants" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18, 20].map(num => (
                        <SelectItem key={num} value={num.toString()} className="text-sm">
                          {num} {num === 1 ? 'Person' : 'People'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="panditGenderPreference" className="text-sm font-medium">Pandit Gender Preference</Label>
                  <Select
                    value={formData.panditGenderPreference}
                    onValueChange={(value) => setFormData({...formData, panditGenderPreference: value})}
                  >
                    <SelectTrigger className="h-11 text-sm rounded-lg">
                      <SelectValue placeholder="Select preference" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any" className="text-sm">No Preference</SelectItem>
                      <SelectItem value="male" className="text-sm">Male Pandit</SelectItem>
                      <SelectItem value="female" className="text-sm">Female Pandit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Delivery Mode</Label>
                  <RadioGroup
                    value={formData.deliveryMode}
                    onValueChange={(value) => setFormData({...formData, deliveryMode: value})}
                    className="flex gap-4 pt-1"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="in-person" id="in-person" className="h-4 w-4" />
                      <Label htmlFor="in-person" className="text-sm cursor-pointer">In-Person</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="virtual" id="virtual" className="h-4 w-4" />
                      <Label htmlFor="virtual" className="text-sm cursor-pointer">Virtual/Online</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mobileNumber" className="text-sm font-medium">Mobile Number</Label>
                  <Input
                    id="mobileNumber"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData({...formData, mobileNumber: e.target.value})}
                    className="h-11 text-sm rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emailAddress" className="text-sm font-medium">Email Address (Optional)</Label>
                  <Input
                    id="emailAddress"
                    type="email"
                    placeholder="your.email@example.com"
                    value={formData.emailAddress}
                    onChange={(e) => setFormData({...formData, emailAddress: e.target.value})}
                    className="h-11 text-sm rounded-lg"
                  />
                </div>
              </div>

              {/* Ritual Description */}
              {selectedRitualService && (
                <Card className="p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <Info className="w-5 h-5 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1.5 text-sm">
                        About {selectedRitualService.name}
                      </h4>
                      <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                        {selectedRitualService.description}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
                          <Clock className="h-4 w-4 text-gray-500" />
                          <span className="text-gray-700 font-medium">{selectedRitualService.duration}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-orange-50 px-3 py-1.5 rounded-lg">
                          <CreditCard className="h-4 w-4 text-orange-500" />
                          <span className="text-orange-700 font-semibold">₹{selectedRitualService.price.toLocaleString()}</span>
                          {selectedRitualService.priceRange && (
                            <span className="text-orange-500 text-xs">
                              (₹{selectedRitualService.priceRange.min.toLocaleString()} - ₹{selectedRitualService.priceRange.max.toLocaleString()})
                            </span>
                          )}
                        </div>
                      </div>
                      {selectedRitualService.requirements && selectedRitualService.requirements.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <span className="text-xs font-medium text-gray-700">Required items: </span>
                          <span className="text-xs text-gray-600">{selectedRitualService.requirements.join(", ")}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              )}

              {/* Cost Estimator */}
              <Card className="p-4 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 text-sm">
                        Estimated Cost
                      </h4>
                      <p className="text-xs text-gray-500 mt-0.5">
                        *May vary based on services
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-orange-600">
                      ₹{calculateTotal().toLocaleString()}
                    </div>
                    <p className="text-xs text-gray-500">Total estimate</p>
                  </div>
                </div>
              </Card>

              {/* Consent Checkbox */}
              <div className="flex items-start space-x-3 p-3 border rounded-lg bg-gray-50">
                <Checkbox
                  id="confirmationConsent"
                  checked={formData.confirmationConsent}
                  onCheckedChange={(checked) => setFormData({...formData, confirmationConsent: checked as boolean})}
                  className="h-5 w-5 mt-0.5"
                />
                <Label htmlFor="confirmationConsent" className="text-sm leading-relaxed cursor-pointer">
                  I confirm that the details entered are correct and I consent to proceed with the booking.
                </Label>
              </div>

              <Button
                onClick={() => setStep(2)}
                className="w-full h-12 text-base font-semibold bg-gradient-to-r from-orange-600 to-orange-800 hover:from-orange-700 hover:to-orange-900 text-white rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={
                  (!formData.locationId && !formData.selectedApiLocationId) ||
                  !formData.ritualId ||
                  !formData.confirmationConsent ||
                  (formData.bookingFor === "others" && (!formData.beneficiaryName || !formData.beneficiaryPhone || !formData.relationToBeneficiary))
                }
              >
                Continue to Heritage Guide Selection →
              </Button>
              </div>
            </div>
          )}

          {/* Step 2: Enhanced Heritage Guide Selection & Add-ons */}
          {step === 2 && (
            <TooltipProvider>
              <div className="space-y-4">
                <h3 className="text-xs sm:text-sm font-semibold">🔹 Step 2: Heritage Guide Selection & Services</h3>

                {/* Show selected ritual info - API data or legacy static data */}
                {(selectedApiRitualData || (selectedRitualService && selectedLocation)) && (
                  <Card className="p-2 sm:p-3 bg-gradient-to-r from-orange-50 to-amber-50 border-orange-100">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <div>
                        <h4 className="font-semibold text-orange-900 text-xs">
                          {selectedApiRitualData?.name || selectedRitualService?.name}
                        </h4>
                        <p className="text-[11px] text-orange-700">
                          {formData.location || selectedLocation?.name || 'Location not selected'}
                          {formData.venue && ` - ${formData.venue}`}
                        </p>
                        {selectedApiRitualData?.categoryName && (
                          <p className="text-[10px] text-orange-600 mt-0.5">{selectedApiRitualData.categoryName}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-orange-600">
                          ₹{(selectedApiRitualData?.baseCost || selectedRitualService?.price || 0).toLocaleString()}
                        </p>
                        <p className="text-[10px] text-orange-500">
                          {selectedApiRitualData?.durationHours ? `${selectedApiRitualData.durationHours} hours` : selectedRitualService?.duration || ''}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Heritage Guide Selection - Enhanced UI */}
                <div className="space-y-4">
                  {/* Section Header */}
                  <div className="flex items-center justify-between border-l-4 border-orange-500 pl-3">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">Pandit Selection & Services</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Select Pandit</p>
                    </div>
                    {!selectedApiGuideData && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs border-orange-200 text-orange-600 hover:bg-orange-50"
                        onClick={() => {
                          // Toggle filter visibility or show filter modal
                        }}
                      >
                        <Filter className="w-3.5 h-3.5 mr-1.5" />
                        Filters
                      </Button>
                    )}
                  </div>

                  {/* Show selected guide with change option */}
                  {selectedApiGuideData && (
                    <Card className="p-4 border-2 border-purple-400 bg-gradient-to-r from-purple-50 to-orange-50 shadow-sm">
                      <div className="flex items-start gap-4">
                        {/* Avatar with online indicator */}
                        <div className="relative flex-shrink-0">
                          {selectedApiGuideData.profilePicPresignedUrl && !imageErrors.has(`guide-${selectedApiGuideData.id}`) ? (
                            <img
                              src={selectedApiGuideData.profilePicPresignedUrl}
                              alt={selectedApiGuideData.name}
                              className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md"
                              onError={() => handleImageError(`guide-${selectedApiGuideData.id}`)}
                            />
                          ) : (
                            <DefaultGuideAvatar name={selectedApiGuideData.name} className="w-14 h-14 text-lg border-2 border-white shadow-md" />
                          )}
                          {selectedApiGuideData.isWorking && (
                            <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div>
                              <h5 className="text-sm font-semibold text-gray-900">
                                {selectedApiGuideData.title ? `${selectedApiGuideData.title} ` : ''}{selectedApiGuideData.name}
                              </h5>
                              <p className="text-xs text-gray-500 mt-0.5">
                                {selectedApiGuideData.religion && selectedApiGuideData.religion !== 'None' ? selectedApiGuideData.religion + ' Scholar' : 'Heritage Guide'}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-base font-bold text-orange-600">₹{(selectedApiRitualData?.baseCost || selectedRitualService?.price || 2500).toLocaleString()}</p>
                              <Badge className="bg-orange-500 text-white text-[10px] mt-1">Selected</Badge>
                            </div>
                          </div>

                          {/* Stats row */}
                          <div className="flex items-center gap-3 mt-2 text-xs text-gray-600">
                            <span className="flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              4.9
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-gray-400" />
                              {selectedApiGuideData.totalExperienceYears || 10}+ years
                            </span>
                          </div>

                          {/* Response badge */}
                          <Badge variant="outline" className="mt-2 text-[10px] border-gray-200 text-gray-600">
                            <Clock className="w-3 h-3 mr-1" />
                            Responds within 2 hours
                          </Badge>

                          {/* Languages */}
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {['Hindi', 'Sanskrit', 'English'].map((lang) => (
                              <Badge key={lang} variant="outline" className="text-[10px] bg-white border-gray-200 text-gray-600">
                                {lang}
                              </Badge>
                            ))}
                          </div>

                          {/* Action buttons */}
                          <div className="flex items-center gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                            {selectedApiGuideData.contactNumber && (
                              <Button variant="outline" size="sm" className="h-7 text-xs border-green-200 text-green-600 hover:bg-green-50">
                                <Phone className="w-3 h-3 mr-1" />
                                Call
                              </Button>
                            )}
                            <Button variant="outline" size="sm" className="h-7 text-xs border-gray-200 text-gray-600 hover:bg-gray-50">
                              <MessageCircle className="w-3 h-3 mr-1" />
                              Chat
                            </Button>
                            {selectedApiGuideData.email && (
                              <Button variant="outline" size="sm" className="h-7 text-xs border-gray-200 text-gray-600 hover:bg-gray-50">
                                <Mail className="w-3 h-3 mr-1" />
                                Email
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              className="ml-auto h-7 text-xs border-orange-200 text-orange-600 hover:bg-orange-50"
                              onClick={() => {
                                setSelectedApiGuideData(null);
                                setFormData({
                                  ...formData,
                                  selectedApiGuideId: "",
                                  selectedGuideId: "",
                                  selectedPandit: ""
                                });
                              }}
                            >
                              Change Pandit
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  )}

                  {/* Filters and search - show when no guide is selected */}
                  {!selectedApiGuideData && (
                    <>
                      {/* Search and Filter row */}
                      <div className="space-y-3">
                        {/* Search input */}
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            placeholder="Search guides by name, email, or religion..."
                            value={guideSearchQuery}
                            onChange={(e) => setGuideSearchQuery(e.target.value)}
                            className="h-10 pl-9 text-sm rounded-lg border-gray-200"
                          />
                          {guideSearchQuery && (
                            <button
                              type="button"
                              onClick={() => setGuideSearchQuery("")}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                              ×
                            </button>
                          )}
                        </div>

                        {/* Filter row */}
                        <div className="flex flex-wrap items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                          {/* Religion/Language filter */}
                          <Select
                            value={guideFilters.religion}
                            onValueChange={(value) => setGuideFilters({...guideFilters, religion: value})}
                          >
                            <SelectTrigger className="w-[140px] h-9 text-xs bg-white border-gray-200">
                              <SelectValue placeholder="All Languages" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all" className="text-xs">All Languages</SelectItem>
                              {availableReligions.map(religion => (
                                <SelectItem key={religion} value={religion} className="text-xs">{religion}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {/* Specialties filter */}
                          <Select
                            value={guideFilters.experience}
                            onValueChange={(value) => setGuideFilters({...guideFilters, experience: value})}
                          >
                            <SelectTrigger className="w-[140px] h-9 text-xs bg-white border-gray-200">
                              <SelectValue placeholder="All Specialties" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all" className="text-xs">All Specialties</SelectItem>
                              <SelectItem value="5" className="text-xs">Shraddh</SelectItem>
                              <SelectItem value="10" className="text-xs">Tripindi</SelectItem>
                              <SelectItem value="15" className="text-xs">Pitra Dosh</SelectItem>
                              <SelectItem value="20" className="text-xs">Gaya Shraddh</SelectItem>
                            </SelectContent>
                          </Select>

                          {/* Ratings filter */}
                          <Select defaultValue="all">
                            <SelectTrigger className="w-[130px] h-9 text-xs bg-white border-gray-200">
                              <SelectValue placeholder="All Ratings" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all" className="text-xs">All Ratings</SelectItem>
                              <SelectItem value="4.5" className="text-xs">4.5+ Stars</SelectItem>
                              <SelectItem value="4" className="text-xs">4+ Stars</SelectItem>
                              <SelectItem value="3.5" className="text-xs">3.5+ Stars</SelectItem>
                            </SelectContent>
                          </Select>

                          {/* Available checkbox */}
                          <div className="flex items-center gap-2 ml-auto">
                            <Checkbox
                              id="availableDate"
                              checked={guideFilters.availability}
                              onCheckedChange={(checked) => setGuideFilters({...guideFilters, availability: checked as boolean})}
                              className="h-4 w-4 border-orange-300 data-[state=checked]:bg-orange-500 data-[state=checked]:border-orange-500"
                            />
                            <Label htmlFor="availableDate" className="text-xs text-gray-700 cursor-pointer">
                              Available on selected date
                            </Label>
                          </div>
                        </div>
                      </div>

                      {/* Guide cards - Better layout */}
                      {filteredApiHeritageUsers.length === 0 ? (
                        <Card className="p-6 text-center border-dashed border-2">
                          {isLoadingApiData ? (
                            <div className="flex flex-col items-center justify-center gap-2">
                              <Loader2 className="w-6 h-6 text-orange-500 animate-spin" />
                              <p className="text-gray-500 text-sm">Loading heritage guides...</p>
                            </div>
                          ) : guideSearchQuery || guideFilters.religion !== "all" || guideFilters.experience !== "all" || guideFilters.availability ? (
                            <div>
                              <p className="text-gray-500 text-sm">No guides match your filters</p>
                              <Button
                                variant="link"
                                size="sm"
                                className="text-sm text-orange-500 mt-2"
                                onClick={() => {
                                  setGuideSearchQuery("");
                                  setGuideFilters({ religion: "all", experience: "all", availability: false });
                                }}
                              >
                                Clear all filters
                              </Button>
                            </div>
                          ) : (
                            <p className="text-gray-500 text-sm">No heritage guides available.</p>
                          )}
                        </Card>
                      ) : (
                        <div className="max-h-[400px] overflow-y-auto space-y-3 pr-1 p-3 bg-gray-100 rounded-xl">
                          {filteredApiHeritageUsers.map((guide) => {
                            const isSelected = formData.selectedApiGuideId === guide.id;
                            // Generate mock data for enhanced display
                            const mockRituals = ['Shraddh', 'Tripindi', 'Pitra Paksha'].slice(0, Math.floor(Math.random() * 3) + 1);
                            const mockLanguages = ['Hindi', 'Sanskrit', 'English'].slice(0, Math.floor(Math.random() * 3) + 1);
                            const mockPrice = 2000 + Math.floor(Math.random() * 2000);
                            const mockRating = (4 + Math.random()).toFixed(1);
                            const mockRitualCount = Math.floor(Math.random() * 400) + 100;

                            return (
                              <Card
                                key={guide.id}
                                className={`p-4 cursor-pointer transition-all shadow-md hover:shadow-xl ${
                                  isSelected
                                    ? 'ring-2 ring-orange-400 border-orange-400 bg-orange-50/30 shadow-orange-100'
                                    : 'hover:border-orange-200 bg-white border-gray-100'
                                }`}
                                onClick={() => {
                                  setFormData({
                                    ...formData,
                                    selectedApiGuideId: guide.id,
                                    selectedGuideId: guide.id,
                                    selectedPandit: guide.id
                                  });
                                  setSelectedApiGuideData(guide);
                                }}
                              >
                                <div className="flex items-start gap-4">
                                  {/* Avatar with online indicator */}
                                  <div className="relative flex-shrink-0">
                                    {(guide.profilePicThumbnailPresignedUrl || guide.profilePicPresignedUrl) && !imageErrors.has(`guide-list-${guide.id}`) ? (
                                      <img
                                        src={guide.profilePicThumbnailPresignedUrl || guide.profilePicPresignedUrl}
                                        alt={guide.name}
                                        className="w-14 h-14 rounded-full object-cover border-2 border-gray-100"
                                        onError={() => handleImageError(`guide-list-${guide.id}`)}
                                      />
                                    ) : (
                                      <DefaultGuideAvatar name={guide.name} className="w-14 h-14 text-lg border-2 border-gray-100" />
                                    )}
                                    {guide.isWorking && (
                                      <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                                    )}
                                  </div>

                                  {/* Main content */}
                                  <div className="flex-1 min-w-0">
                                    {/* Name and price row */}
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        <h5 className="text-sm font-semibold text-gray-900">
                                          {guide.title ? `${guide.title} ` : ''}{guide.name}
                                        </h5>
                                        <p className="text-xs text-gray-500">
                                          {guide.religion && guide.religion !== 'None' ? guide.religion + ' Scholar' : 'Traditional Heritage Guide'}
                                        </p>
                                      </div>
                                      <div className="text-right flex-shrink-0">
                                        <p className="text-base font-bold text-orange-600">₹{mockPrice.toLocaleString()}</p>
                                        {isSelected && (
                                          <Badge className="bg-orange-500 text-white text-[10px] mt-1">Selected</Badge>
                                        )}
                                      </div>
                                    </div>

                                    {/* Stats row */}
                                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-600">
                                      <span className="flex items-center gap-1">
                                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                        {mockRating}
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                        {mockRitualCount} rituals
                                      </span>
                                      <span className="flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                                        {guide.totalExperienceYears || 10} years
                                      </span>
                                    </div>

                                    {/* Response time badge */}
                                    <div className="flex items-center gap-2 mt-2">
                                      <Badge variant="outline" className="text-[10px] border-gray-200 text-gray-600 bg-white">
                                        Responds Within 2 hours
                                      </Badge>
                                      {guide.contactNumber && <Phone className="w-3 h-3 text-gray-400" />}
                                      {guide.email && <Mail className="w-3 h-3 text-gray-400" />}
                                    </div>

                                    {/* Specialty badges */}
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                      {mockRituals.map((ritual) => (
                                        <Badge
                                          key={ritual}
                                          className="text-[10px] bg-gray-700 text-white hover:bg-gray-800"
                                        >
                                          {ritual}
                                        </Badge>
                                      ))}
                                    </div>

                                    {/* Language badges */}
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                      {mockLanguages.map((lang) => (
                                        <Badge key={lang} variant="outline" className="text-[10px] bg-white border-gray-200 text-gray-600">
                                          {lang}
                                        </Badge>
                                      ))}
                                    </div>

                                    {/* Action buttons */}
                                    <div className="flex items-center gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                                      {guide.contactNumber && (
                                        <Button variant="outline" size="sm" className="h-7 text-xs border-green-200 text-green-600 hover:bg-green-50">
                                          <Phone className="w-3 h-3 mr-1" />
                                          Call
                                        </Button>
                                      )}
                                      <Button variant="outline" size="sm" className="h-7 text-xs border-gray-200 text-gray-600 hover:bg-gray-50">
                                        <MessageCircle className="w-3 h-3 mr-1" />
                                        Chat
                                      </Button>
                                      {guide.email && (
                                        <Button variant="outline" size="sm" className="h-7 text-xs border-gray-200 text-gray-600 hover:bg-gray-50">
                                          <Mail className="w-3 h-3 mr-1" />
                                          Email
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </Card>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Add-on Services - Clean Card Layout */}
                <div className="space-y-4">
                  {isLoadingApiData ? (
                    <div className="flex items-center justify-center h-24 bg-gray-50 rounded-xl border">
                      <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                      <span className="ml-2 text-sm text-gray-500">Loading add-on services...</span>
                    </div>
                  ) : apiAddonTypes.length === 0 ? (
                    <div className="flex items-center justify-center h-24 bg-gray-50 rounded-xl border border-dashed">
                      <p className="text-sm text-gray-400">No add-on services available</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {apiAddonTypes.map((addon) => {
                        const isSelected = formData.services.includes(addon.id);
                        return (
                          <div
                            key={addon.id}
                            className={`relative flex items-start gap-3 p-4 bg-white border rounded-xl cursor-pointer transition-all hover:shadow-sm ${
                              isSelected ? 'border-orange-300 bg-orange-50/30' : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => {
                              if (isSelected) {
                                setFormData({...formData, services: formData.services.filter(s => s !== addon.id)});
                              } else {
                                setFormData({...formData, services: [...formData.services, addon.id]});
                              }
                            }}
                          >
                            <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                              isSelected ? 'border-orange-500 bg-orange-500' : 'border-gray-300'
                            }`}>
                              {isSelected && (
                                <CheckCircle className="w-3 h-3 text-white" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-gray-900">{addon.name}</span>
                                <span className="text-sm font-semibold text-gray-900">- ₹{addon.baseCost}</span>
                                {addon.category?.name && (
                                  <Badge variant="outline" className="text-[10px] bg-gray-50 border-gray-200 text-gray-500">
                                    {addon.category.name}
                                  </Badge>
                                )}
                                {addon.description && (
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <Info className="w-3.5 h-3.5 text-gray-400" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                      <p className="max-w-xs text-xs">{addon.description}</p>
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                              </div>
                              {addon.description && (
                                <p className="text-xs text-gray-500 mt-1">{addon.description}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {formData.services.length >= 3 && (
                    <div className="bg-green-50 border border-green-200 rounded-xl p-3">
                      <p className="text-sm text-green-700">
                        🎉 Bundle Discount Applied! Save 15% on 3+ services
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <Label htmlFor="instructions" className="text-sm font-medium text-gray-900">
                    Special Instructions & Requirements
                  </Label>
                  <Textarea
                    id="instructions"
                    placeholder="Mention any specific family needs (accessibility, dietary requirements)&#10;"
                    value={formData.specialInstructions}
                    onChange={(e) => setFormData({...formData, specialInstructions: e.target.value})}
                    className="min-h-[100px] text-sm bg-white border-gray-200 rounded-xl resize-none"
                  />
                  <div className="flex gap-2 flex-wrap">
                    {[
                      "+ Wheelchair accessibility needed",
                      "+ Vegetarian meals only",
                      "+ Evening ceremony preferred",
                      "+ Large family gathering"
                    ].map((suggestion) => (
                      <Button
                        key={suggestion}
                        variant="outline"
                        size="sm"
                        className="h-8 px-4 text-xs rounded-full border-orange-300 text-orange-600 hover:bg-orange-50 hover:border-orange-400 bg-white"
                        onClick={() => {
                          const cleanSuggestion = suggestion.replace('+ ', '');
                          const current = formData.specialInstructions;
                          // Prevent adding duplicate suggestions
                          if (current.includes(cleanSuggestion)) return;
                          const newText = current ? `${current}\n• ${cleanSuggestion}` : `• ${cleanSuggestion}`;
                          setFormData({...formData, specialInstructions: newText});
                        }}
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Price Breakdown - Lavender Background */}
                <div className="bg-purple-50/70 rounded-xl p-4 space-y-3">
                  <h4 className="font-semibold flex items-center gap-2 text-sm text-purple-900">
                    <CreditCard className="w-4 h-4" />
                    Price Breakdown
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-gray-700">
                      <span>Base Ritual Cost ({selectedApiRitualData?.name || formData.ritualType || 'Ritual'})</span>
                      <span className="font-medium">₹{selectedApiRitualData?.baseCost || selectedRitualService?.price || 2500}</span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                      <span>Group Size ({getPricingBracket(formData.numberOfParticipants)})</span>
                      <span className="font-medium">x{pricingBrackets[getPricingBracket(formData.numberOfParticipants) as keyof typeof pricingBrackets].multiplier}</span>
                    </div>
                    {formData.services.map(serviceId => {
                      const addon = getAddonTypeById(serviceId);
                      return addon ? (
                        <div key={serviceId} className="flex justify-between text-gray-700">
                          <span>{addon.name}</span>
                          <span className="font-medium">₹{addon.baseCost}</span>
                        </div>
                      ) : null;
                    })}
                    {formData.services.length >= 3 && (
                      <div className="flex justify-between text-green-600">
                        <span>Bundle Discount (15%)</span>
                        <span className="font-medium">-₹{Math.round(formData.services.reduce((total, serviceId) => {
                          const addon = getAddonTypeById(serviceId);
                          return total + (addon?.baseCost || 0);
                        }, 0) * 0.15)}</span>
                      </div>
                    )}
                    {formData.deliveryMode === 'virtual' && (
                      <div className="flex justify-between text-blue-600">
                        <span>Virtual Ceremony Discount (30%)</span>
                        <span className="font-medium">-30%</span>
                      </div>
                    )}
                    <div className="border-t border-purple-200 pt-3 mt-3 flex justify-between">
                      <span className="text-base font-semibold text-gray-900">Total Amount</span>
                      <span className="text-lg font-bold text-orange-600">₹{calculateTotal().toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Communication Preferences */}
                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2 text-sm text-gray-900">
                    <MessageCircle className="w-4 h-4" />
                    Communication Preferences
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { id: "whatsapp", label: "WhatsApp Updates", icon: "📱", desc: "Get booking confirmations and reminders", color: "green" },
                      { id: "sms", label: "SMS Alerts", icon: "💬", desc: "Important updates via text message", color: "blue" },
                      { id: "email", label: "Email Notifications", icon: "📧", desc: "Detailed booking information and receipts", color: "purple" }
                    ].map((option) => {
                      const isChecked = formData.reminderOptions[option.id as keyof typeof formData.reminderOptions];
                      return (
                        <div
                          key={option.id}
                          className={`flex items-start gap-3 p-4 bg-white border rounded-xl cursor-pointer transition-all ${
                            isChecked ? 'border-orange-300' : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setFormData({
                            ...formData,
                            reminderOptions: {...formData.reminderOptions, [option.id]: !isChecked}
                          })}
                        >
                          <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            isChecked ? 'border-green-500 bg-green-500' : 'border-gray-300'
                          }`}>
                            {isChecked && (
                              <CheckCircle className="w-3 h-3 text-white" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-base">{option.icon}</span>
                              <span className="text-sm font-medium text-gray-900">{option.label}</span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">{option.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Payment Options */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-900">Payment Options</Label>
                  <RadioGroup defaultValue="full" className="space-y-2">
                    <div className="flex items-center space-x-3 p-3 bg-white border border-gray-200 rounded-xl">
                      <RadioGroupItem value="full" id="full-payment" className="h-5 w-5 border-orange-300 text-orange-500" />
                      <Label htmlFor="full-payment" className="text-sm font-medium text-gray-900 cursor-pointer">
                        Pay Full Amount (₹{calculateTotal().toLocaleString()})
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-3 bg-white border border-gray-200 rounded-xl">
                      <RadioGroupItem value="advance" id="advance-payment" className="h-5 w-5 border-orange-300 text-orange-500" />
                      <Label htmlFor="advance-payment" className="text-sm text-gray-700 cursor-pointer">
                        Pay Advance (₹{Math.round(calculateTotal() * 0.3).toLocaleString()}) - 30% now, rest before ceremony
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Footer Buttons */}
                <div className="flex gap-3 pt-2">
                  <Button
                    onClick={() => setStep(1)}
                    variant="outline"
                    className="flex-1 h-12 text-sm font-medium rounded-xl border-gray-200 bg-white hover:bg-gray-50 text-gray-700"
                  >
                    ← Back
                  </Button>
                  <Button
                    onClick={() => setStep(3)}
                    className="flex-1 h-12 text-sm font-medium rounded-xl bg-orange-500 hover:bg-orange-600 text-white"
                    disabled={!formData.selectedGuideId && !formData.selectedApiGuideId}
                  >
                    Continue to Confirmation →
                  </Button>
                </div>
              </div>
            </TooltipProvider>
          )}

          {/* Step 3: Enhanced Confirmation & Summary */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm sm:text-base font-semibold">
                  Review & Confirm Booking
                </h3>
                <Button variant="outline" size="sm" className="h-9 text-xs px-3">
                  <MessageCircle className="w-4 h-4 mr-1" />
                  Need Help?
                </Button>
              </div>

              {/* Comprehensive Order Review */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Ritual Details Section */}
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sm">Ritual Details</h4>
                    <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="h-8 text-xs px-2">
                      <Edit className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Ritual:</span>
                      <span className="font-medium text-gray-900">{selectedApiRitualData?.name || selectedRitualService?.name || formData.ritualType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Category:</span>
                      <span className="font-medium text-gray-900">{selectedApiRitualData?.categoryName || selectedRitualService?.category || formData.ritualCategory}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Location:</span>
                      <span className="font-medium text-gray-900">
                        {selectedApiLocationData
                          ? `${selectedApiLocationData.name}${selectedApiLocationData.stateName ? `, ${selectedApiLocationData.stateName}` : ''}`
                          : selectedLocation?.name || formData.location}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Duration:</span>
                      <span className="font-medium text-gray-900">{selectedApiRitualData?.durationHours ? `${selectedApiRitualData.durationHours} hours` : selectedRitualService?.duration || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Date:</span>
                      <span className="font-medium text-gray-900">{formData.preferredDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Time:</span>
                      <span className="font-medium text-gray-900 capitalize">{formData.timePreference}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Participants:</span>
                      <span className="font-medium text-gray-900">{formData.numberOfParticipants} people</span>
                    </div>
                  </div>
                </Card>

                {/* Selected Heritage Guide Details */}
                {(formData.selectedGuideId || selectedApiGuideData) && (
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-sm">Selected Heritage Guide</h4>
                      <Button variant="ghost" size="sm" onClick={() => setStep(2)} className="h-8 text-xs px-2">
                        <Edit className="w-3.5 h-3.5 mr-1" />
                        Change
                      </Button>
                    </div>
                    {selectedApiGuideData ? (
                      <div className="flex items-start space-x-3">
                        {selectedApiGuideData.profilePicPresignedUrl && !imageErrors.has(`guide-${selectedApiGuideData.id}`) ? (
                          <img
                            src={selectedApiGuideData.profilePicPresignedUrl}
                            alt={selectedApiGuideData.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-orange-100"
                            onError={() => handleImageError(`guide-${selectedApiGuideData.id}`)}
                          />
                        ) : (
                          <DefaultGuideAvatar name={selectedApiGuideData.name} className="w-12 h-12 text-sm border-2 border-orange-100" />
                        )}
                        <div className="flex-1">
                          <h5 className="font-medium text-sm">{selectedApiGuideData.title ? `${selectedApiGuideData.title} ` : ''}{selectedApiGuideData.name}</h5>
                          {selectedApiGuideData.religion && selectedApiGuideData.religion !== 'None' && (
                            <p className="text-xs text-gray-500">{selectedApiGuideData.religion}</p>
                          )}
                          <div className="flex items-center gap-2 mt-1 text-xs">
                            {selectedApiGuideData.totalExperienceYears && (
                              <span className="flex items-center">
                                <Star className="w-3.5 h-3.5 mr-0.5 text-yellow-500 fill-current" />
                                {selectedApiGuideData.totalExperienceYears} yrs exp
                              </span>
                            )}
                            {selectedApiGuideData.isWorking && (
                              <span className="text-green-600">Online</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (() => {
                      const selectedGuide = getGuideById(formData.selectedGuideId);
                      return selectedGuide ? (
                        <div className="flex items-start space-x-3">
                          <img
                            src={selectedGuide.photo}
                            alt={selectedGuide.name}
                            className="w-12 h-12 rounded-full object-cover border-2 border-orange-100"
                          />
                          <div className="flex-1">
                            <h5 className="font-medium text-sm">{selectedGuide.title} {selectedGuide.name}</h5>
                            <p className="text-xs text-gray-500">{selectedGuide.experience} experience</p>
                            <div className="flex items-center gap-2 mt-1 text-xs">
                              <span className="flex items-center">
                                <Star className="w-3.5 h-3.5 mr-0.5 text-yellow-500 fill-current" />
                                {selectedGuide.rating}
                              </span>
                              <span>{selectedGuide.totalBookings} bookings</span>
                            </div>
                            <div className="flex gap-1 mt-1">
                              {selectedGuide.languages.map(lang => (
                                <span key={lang} className="text-[10px] px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded">
                                  {lang}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-orange-600 text-sm">
                              ₹{selectedGuide.priceRange.min.toLocaleString()} - ₹{selectedGuide.priceRange.max.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ) : null;
                    })()}
                  </Card>
                )}
              </div>

              {/* Itemized Add-ons */}
              {formData.services.length > 0 && (
                <Card className="p-4 border-orange-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-orange-600" />
                      </div>
                      <h4 className="font-semibold text-sm text-gray-800">Selected Add-on Services</h4>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setStep(2)} className="h-8 text-xs px-2 text-orange-600 hover:text-orange-700 hover:bg-orange-50">
                      <Edit className="w-3.5 h-3.5 mr-1" />
                      Modify
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {formData.services.map((serviceId, index) => {
                      const addon = getAddonTypeById(serviceId);
                      return addon ? (
                        <div key={serviceId} className="flex justify-between items-center p-3 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-100/50">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white shadow-sm border border-orange-100 flex items-center justify-center">
                              <span className="text-orange-500 font-semibold text-sm">{index + 1}</span>
                            </div>
                            <div>
                              <span className="font-medium text-sm text-gray-800">{addon.name}</span>
                              {addon.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{addon.description}</p>}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-lg border border-orange-100 shadow-sm">
                            <IndianRupee className="w-3.5 h-3.5 text-orange-600" />
                            <span className="font-semibold text-sm text-orange-600">{addon.baseCost.toLocaleString()}</span>
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                  <div className="mt-3 pt-3 border-t border-orange-100 flex justify-between items-center">
                    <span className="text-xs text-gray-500">{formData.services.length} add-on{formData.services.length > 1 ? 's' : ''} selected</span>
                    <div className="flex items-center gap-1 text-sm font-semibold text-gray-700">
                      <span>Total:</span>
                      <IndianRupee className="w-3.5 h-3.5" />
                      <span>{formData.services.reduce((sum, serviceId) => {
                        const addon = getAddonTypeById(serviceId);
                        return sum + (addon?.baseCost || 0);
                      }, 0).toLocaleString()}</span>
                    </div>
                  </div>
                </Card>
              )}

              {/* Payment Details */}
              <Card className="p-4">
                <h4 className="font-semibold mb-3 text-sm">Payment Details</h4>

                {/* Promo Code */}
                <div className="space-y-2 mb-3">
                  <Label htmlFor="promoCode" className="text-sm">Promo/Discount Code (enter 12 digit code)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="promoCode"
                      placeholder="Enter discount code"
                      className="flex-1 h-10 text-sm"
                    />
                    <Button variant="outline" className="h-10 text-sm px-4">Apply</Button>
                  </div>
                </div>

                {/* Payment Breakdown */}
                <div className="space-y-2 text-sm border-t pt-3">
                  <div className="flex justify-between">
                    <span>Base Ritual Cost ({selectedApiRitualData?.name || selectedRitualService?.name || formData.ritualType})</span>
                    <span>₹{selectedApiRitualData?.baseCost || selectedRitualService?.price || 2500}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Group Size ({getPricingBracket(formData.numberOfParticipants)})</span>
                    <span>x{pricingBrackets[getPricingBracket(formData.numberOfParticipants) as keyof typeof pricingBrackets].multiplier}</span>
                  </div>
                  {formData.services.map(serviceId => {
                    const addon = getAddonTypeById(serviceId);
                    return addon ? (
                      <div key={serviceId} className="flex justify-between">
                        <span>{addon.name}</span>
                        <span>₹{addon.baseCost}</span>
                      </div>
                    ) : null;
                  })}
                  {formData.services.length >= 3 && (
                    <div className="flex justify-between text-green-600">
                      <span>Bundle Discount (15%)</span>
                      <span>-₹{Math.round(formData.services.reduce((total, serviceId) => {
                        const addon = getAddonTypeById(serviceId);
                        return total + (addon?.baseCost || 0);
                      }, 0) * 0.15)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Service Charges</span>
                    <span>₹99</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (18%)</span>
                    <span>₹{Math.round(calculateTotal() * 0.18)}</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between font-semibold text-base">
                    <span>Total Amount</span>
                    <span className="text-primary">₹{Math.round(calculateTotal() * 1.18 + 99).toLocaleString()}</span>
                  </div>
                </div>

                {/* Payment Method Selection */}
                <div className="mt-4">
                  <Label className="text-sm font-medium mb-2 block">Preferred Payment Method</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {[
                      { id: "upi", label: "UPI", icon: "📱" },
                      { id: "card", label: "Card", icon: "💳" },
                      { id: "netbanking", label: "Net Banking", icon: "🏦" },
                      { id: "wallet", label: "Wallet", icon: "👛" }
                    ].map((method) => (
                      <div key={method.id} className="flex items-center space-x-2 p-2.5 border rounded-lg cursor-pointer hover:bg-gray-50 hover:border-orange-200">
                        <RadioGroup defaultValue="upi">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value={method.id} id={method.id} className="h-4 w-4" />
                            <Label htmlFor={method.id} className="flex items-center gap-1.5 cursor-pointer">
                              <span className="text-sm">{method.icon}</span>
                              <span className="text-sm">{method.label}</span>
                            </Label>
                          </div>
                        </RadioGroup>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Final Consent & Actions */}
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-3 border rounded-lg bg-gray-50">
                  <Checkbox
                    id="finalConsent"
                    checked={formData.confirmationConsent}
                    onCheckedChange={(checked) => setFormData({...formData, confirmationConsent: checked as boolean})}
                    className="h-5 w-5 mt-0.5"
                  />
                  <Label htmlFor="finalConsent" className="text-sm leading-relaxed cursor-pointer">
                    I confirm that all details are correct and agree to the terms and conditions.
                    I understand the cancellation and refund policies.
                  </Label>
                </div>

                <div className="flex gap-3">
                  <Button onClick={() => setStep(2)} variant="outline" className="flex-1 h-12 text-sm font-medium rounded-xl border-gray-200 bg-white hover:bg-gray-50 text-gray-700">
                    ← Back to Services
                  </Button>
                  <Button
                    variant="cultural"
                    className="flex-1 h-12 text-sm font-medium rounded-xl bg-gradient-to-r from-orange-600 to-orange-800 hover:from-orange-700 hover:to-orange-900 text-white"
                    disabled={!formData.confirmationConsent}
                    onClick={() => {
                      console.log("Booking confirmed:", formData);
                      window.location.href = '/ritual-confirmation';
                    }}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Pay ₹{Math.round(calculateTotal() * 1.18 + 99).toLocaleString()}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
      
      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
      />
    </Dialog>
  );
};

export default BookRitualModal;