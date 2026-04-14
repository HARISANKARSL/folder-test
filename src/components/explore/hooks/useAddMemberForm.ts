import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { FamilyMember } from "../FamilyTree";

interface AddMemberFormData {
  fullName: string;
  relation: string;
  gender: string;
  birthYear: string;
  birthMonth: string;
  birthDay: string;
  isEstimatedBirth: boolean;
  deathYear: string;
  deathMonth: string;
  deathDay: string;
  isEstimatedDeath: boolean;
  // Location fields
  currentLocation: {
    village: string;
    district: string;
    state: string;
    pinCode: string;
    country: string;
  };
  ancestralLocation: {
    village: string;
    district: string;
    state: string;
    pinCode: string;
    country: string;
  };
  isSameLocation: boolean;
  // Family & Identity
  maritalStatus: string;
  spouseId: string;
  uniqueIdentifier: string;
  contactInfo: {
    phone: string;
    email: string;
  };
  // Cultural & Spiritual
  gotra: string;
  caste: string;
  occupation: string;
  ritualPreferences: {
    hasRituals: boolean;
    specificRituals: string[];
    templeMemberships: string[];
    personalDeities: string[];
  };
  // Additional Info
  isAlive: boolean;
  photoUrl: string;
  bioSummary: string;
  notes: string;
  // File uploads
  documents: Array<{
    type: string;
    name: string;
    url: string;
  }>;
}

interface AddMemberContext {
  type: 'parent' | 'spouse' | 'child';
  selectedMember?: FamilyMember;
}

interface UseAddMemberFormProps {
  context: AddMemberContext | null;
  onClose: () => void;
}

export const useAddMemberForm = ({ context, onClose }: UseAddMemberFormProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<AddMemberFormData>({
    fullName: '',
    relation: '',
    gender: '',
    birthYear: '',
    birthMonth: '',
    birthDay: '',
    isEstimatedBirth: false,
    deathYear: '',
    deathMonth: '',
    deathDay: '',
    isEstimatedDeath: false,
    currentLocation: {
      village: '',
      district: '',
      state: '',
      pinCode: '',
      country: 'India'
    },
    ancestralLocation: {
      village: '',
      district: '',
      state: '',
      pinCode: '',
      country: 'India'
    },
    isSameLocation: true,
    maritalStatus: '',
    spouseId: '',
    uniqueIdentifier: '',
    contactInfo: {
      phone: '',
      email: ''
    },
    gotra: '',
    caste: '',
    occupation: '',
    ritualPreferences: {
      hasRituals: false,
      specificRituals: [],
      templeMemberships: [],
      personalDeities: []
    },
    isAlive: true,
    photoUrl: '',
    bioSummary: '',
    notes: '',
    documents: []
  });

  const [birthDate, setBirthDate] = useState<Date>();
  const [deathDate, setDeathDate] = useState<Date>();

  const getContextualTitle = () => {
    if (!context) return "Add Family Member";
    
    const { type, selectedMember } = context;
    switch (type) {
      case 'parent':
        return selectedMember 
          ? `Add Parent of ${selectedMember.name}`
          : "Add Parent";
      case 'spouse':
        return selectedMember 
          ? `Add Spouse of ${selectedMember.name}`
          : "Add Spouse";
      case 'child':
        return selectedMember 
          ? `Add Child of ${selectedMember.name}`
          : "Add Child";
      default:
        return "Add Family Member";
    }
  };

  const getDashboardContextualMessage = () => {
    if (!context) {
      return "Let us help you begin your family tree. Who would you like to add first?";
    }
    return null;
  };

  const getRelationOptions = () => {
    if (!context?.selectedMember) {
      return [
        'Father', 'Mother', 'Son', 'Daughter', 'Brother', 'Sister',
        'Husband', 'Wife', 'Grandfather', 'Grandmother', 'Uncle', 'Aunt'
      ];
    }

    const { type, selectedMember } = context;
    switch (type) {
      case 'parent':
        return selectedMember.gender === 'male' 
          ? ['Father', 'Stepfather', 'Adoptive Father']
          : ['Mother', 'Stepmother', 'Adoptive Mother'];
      case 'spouse':
        return selectedMember.gender === 'male' 
          ? ['Wife', 'Partner']
          : ['Husband', 'Partner'];
      case 'child':
        return ['Son', 'Daughter', 'Adopted Son', 'Adopted Daughter'];
      default:
        return ['Other'];
    }
  };

  const getGotraSuggestions = () => {
    return [
      'Bharadwaj', 'Kashyap', 'Gautam', 'Agastya', 'Vashisht',
      'Jamadagni', 'Vishvamitra', 'Atri', 'Angiras', 'Pulastya'
    ];
  };

  const getCasteSuggestions = () => {
    return [
      'Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', 'Jat', 'Rajput',
      'Maratha', 'Kayastha', 'Bania', 'Khatri', 'Arora', 'Agarwal'
    ];
  };

  const getVillageSuggestions = () => {
    return [
      'Haridwar', 'Rishikesh', 'Allahabad', 'Varanasi', 'Gaya',
      'Ujjain', 'Nasik', 'Pushkar', 'Badrinath', 'Kedarnath'
    ];
  };

  const getOccupationSuggestions = () => {
    return [
      'Farmer', 'Teacher', 'Business', 'Doctor', 'Engineer', 'Priest',
      'Government Service', 'Army', 'Police', 'Lawyer', 'Shopkeeper',
      'Artisan', 'Labor', 'Homemaker', 'Student', 'Retired'
    ];
  };

  const getMaritalStatusOptions = () => {
    return ['Single', 'Married', 'Widowed', 'Divorced', 'Separated'];
  };

  const getCommonRituals = () => {
    return [
      'Shraddh', 'Tripindi', 'Ganga Aarti', 'Satyanarayan Katha',
      'Navratri', 'Karva Chauth', 'Diwali Pooja', 'Hanuman Chalisa'
    ];
  };

  const getCommonDeities = () => {
    return [
      'Lord Vishnu', 'Lord Shiva', 'Lord Krishna', 'Lord Rama',
      'Goddess Durga', 'Goddess Lakshmi', 'Lord Ganesha', 'Lord Hanuman'
    ];
  };

  const handleSave = () => {
    if (!formData.fullName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter the family member's name.",
        variant: "destructive"
      });
      return;
    }

    const newMember = {
      id: `new_${Date.now()}`,
      name: formData.fullName,
      birth: formData.birthYear,
      death: formData.isAlive ? undefined : formData.deathYear,
      relation: formData.relation,
      gender: formData.gender as 'male' | 'female',
      alive: formData.isAlive,
      occupation: formData.occupation,
      location: formData.currentLocation.village,
      hasRituals: formData.ritualPreferences.hasRituals,
      hasPhotos: !!formData.photoUrl,
      hasStories: false,
      generation: context?.selectedMember ? 
        (context.type === 'parent' ? context.selectedMember.generation - 1 : context.selectedMember.generation + 1) : 
        3, // Default to parent generation
      nodePosition: { x: 100, y: 100 } // Will be calculated based on tree layout
    };

    toast({
      title: "Family Member Added!",
      description: `${formData.fullName} has been added to your family tree.`,
    });

    // Reset form
    setFormData({
      fullName: '',
      relation: '',
      gender: '',
      birthYear: '',
      birthMonth: '',
      birthDay: '',
      isEstimatedBirth: false,
      deathYear: '',
      deathMonth: '',
      deathDay: '',
      isEstimatedDeath: false,
      currentLocation: {
        village: '',
        district: '',
        state: '',
        pinCode: '',
        country: 'India'
      },
      ancestralLocation: {
        village: '',
        district: '',
        state: '',
        pinCode: '',
        country: 'India'
      },
      isSameLocation: true,
      maritalStatus: '',
      spouseId: '',
      uniqueIdentifier: '',
      contactInfo: {
        phone: '',
        email: ''
      },
      gotra: '',
      caste: '',
      occupation: '',
      ritualPreferences: {
        hasRituals: false,
        specificRituals: [],
        templeMemberships: [],
        personalDeities: []
      },
      isAlive: true,
      photoUrl: '',
      bioSummary: '',
      notes: '',
      documents: []
    });

    onClose();
  };

  const handleAutoSuggest = () => {
    // Simulate AI suggestions based on context
    const suggestions = [
      "Based on your gotra and village, we found these possible matches:",
      "• Ramesh Kumar (1958-2019) - Verified by cousin Anil",
      "• Priya Sharma (1963-) - Linked to same village"
    ];
    
    toast({
      title: "AI Suggestions Found",
      description: suggestions.join('\n'),
    });
  };

  return {
    formData,
    setFormData,
    birthDate,
    setBirthDate,
    deathDate,
    setDeathDate,
    getContextualTitle,
    getDashboardContextualMessage,
    getRelationOptions,
    getGotraSuggestions,
    getCasteSuggestions,
    getVillageSuggestions,
    getOccupationSuggestions,
    getMaritalStatusOptions,
    getCommonRituals,
    getCommonDeities,
    handleSave,
    handleAutoSuggest,
  };
};