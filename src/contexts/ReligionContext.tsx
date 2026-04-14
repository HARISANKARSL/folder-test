import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { RELIGIONS, ReligionConstant } from '@/constants/religions';

export type Religion =
  | 'universal'
  | 'hindu'
  | 'muslim'
  | 'sikh'
  | 'christian'
  | 'buddhist'
  | 'jain'
  | 'parsi'
  | 'tribal'
  | 'bahai';

export interface ReligionAdaptation {
  greeting: string;
  description: string;
  terminology: {
    familyTree: string;
    religiousGuide: string;
    ceremony: string;
    community: string;
    heritage: string;
  };
  practitionerTypes: string[];
  calendarSystem: string;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

interface ReligionContextType {
  religion: Religion;
  adaptation: ReligionAdaptation;
  isLoading: boolean;
  setReligion: (religion: Religion) => void;
  setReligionByApi: (primaryReligion?: { code?: string }) => void;
}

export const religionAdaptations: Record<Religion, ReligionAdaptation> = {
  universal: {
    greeting: "Welcome Home",
    description: "Continue your family's spiritual journey and preserve your heritage. Strengthen the bonds that connect generations through shared memories and traditions.",
    terminology: {
      familyTree: "Family Tree",
      religiousGuide: "Guide",
      ceremony: "Ceremony",
      community: "Community",
      heritage: "Heritage"
    },
    practitionerTypes: ["Guide", "Advisor"],
    calendarSystem: "Gregorian",
    theme: { primary: '#468b78', secondary: '#96aa7c', accent: '#468b78' }
  },
  hindu: {
  greeting: "नमस्ते, स्वागतम्",
  description:
    "Continue your family's dharmic journey and preserve your sacred parampara. Honor the traditions passed down through generations and strengthen your vanshavali.",
  terminology: {
    familyTree: "Vanshavali",
    religiousGuide: "Pandit",
    ceremony: "Sanskar",
    community: "Samaj",
    heritage: "Parampara"
  },
  practitionerTypes: ["Pandit", "Acharya", "Purohit"],
  calendarSystem: "Vikram Samvat",
  theme: {
    primary: "#F99A3C",   // saffron orange
    secondary: "#FA9876", // peach / coral
    accent: "#F59A1C",    // deeper saffron
  }
},
  muslim: {
    greeting: "السلام عليكم",
    description: "Continue your family's spiritual journey and faith heritage. Preserve the sacred memories and strengthen the bonds of your Islamic lineage.",
    terminology: {
      familyTree: "Nasab",
      religiousGuide: "Maulvi",
      ceremony: "Rasam",
      community: "Ummah",
      heritage: "Tawarikh"
    },
    practitionerTypes: ["Maulvi", "Imam", "Qazi"],
    calendarSystem: "Hijri",
    theme: { primary: '#0c883aff', secondary: '#15a149ff', accent: '#0f5a2aff' }
  },
  sikh: {
    greeting: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ",
    description: "Continue your khandaan's spiritual journey and preserve your Sikh heritage. Honor the teachings of the Gurus and strengthen your sangat bonds.",
    terminology: {
      familyTree: "Khandaan",
      religiousGuide: "Granthi",
      ceremony: "Anand Karaj",
      community: "Sangat",
      heritage: "Itihas"
    },
    practitionerTypes: ["Granthi", "Singh Sahib"],
    calendarSystem: "Nanakshahi",
    theme: { primary: '#0284c7', secondary: '#0ea5e9', accent: '#38bdf8' }
  },
  christian: {
    greeting: "Peace be with you",
    description: "Continue your family's Christian legacy and preserve your faith traditions. Honor the sacraments and strengthen your congregation bonds.",
    terminology: {
      familyTree: "Genealogy",
      religiousGuide: "Pastor",
      ceremony: "Sacrament",
      community: "Congregation",
      heritage: "Legacy"
    },
    practitionerTypes: ["Pastor", "Priest", "Minister"],
    calendarSystem: "Gregorian",
    theme: { primary: '#193f8f', secondary: '#486ebe', accent: '#1a294b' }
  },
  buddhist: {
    greeting: "नमो बुद्धाय",
    description: "Continue your family's dharma path and preserve your Buddhist heritage. Honor the teachings of Buddha and strengthen your sangha connections.",
    terminology: {
      familyTree: "Ancestry",
      religiousGuide: "Lama",
      ceremony: "Puja",
      community: "Sangha",
      heritage: "Dharma"
    },
    practitionerTypes: ["Lama", "Monk", "Teacher"],
    calendarSystem: "Buddhist",
    theme: { primary: '#d97706', secondary: '#f59e0b', accent: '#fcd34d' }
  },
  jain: {
    greeting: "जय जिनेन्द्र",
    description: "Continue your family's spiritual heritage and preserve your Jain parampara. Honor the path of non-violence and strengthen your sangh bonds.",
    terminology: {
      familyTree: "Vansh",
      religiousGuide: "Acharya",
      ceremony: "Puja",
      community: "Sangh",
      heritage: "Parampara"
    },
    practitionerTypes: ["Acharya", "Muni", "Sadhvi"],
    calendarSystem: "Vira Nirvana Samvat",
    theme: { primary: '#e11d48', secondary: '#f43f5e', accent: '#fb7185' }
  },
  parsi: {
    greeting: "Ushta Te",
    description: "Continue your family's Zoroastrian heritage and preserve your fire legacy. Honor Ahura Mazda's teachings and strengthen your anjuman bonds.",
    terminology: {
      familyTree: "Genealogy",
      religiousGuide: "Mobed",
      ceremony: "Jashan",
      community: "Anjuman",
      heritage: "Traditions"
    },
    practitionerTypes: ["Mobed", "Ervad"],
    calendarSystem: "Zoroastrian",
    theme: { primary: '#dc2626', secondary: '#ef4444', accent: '#f87171' }
  },
  tribal: {
    greeting: "जोहार, सरना",
    description: "Continue your tribal heritage and preserve your ancestral wisdom. Honor the connection with nature and strengthen your clan bonds.",
    terminology: {
      familyTree: "Clan Tree",
      religiousGuide: "Elder",
      ceremony: "Ritual",
      community: "Tribe",
      heritage: "Ancestral Wisdom"
    },
    practitionerTypes: ["Elder", "Shaman", "Wise One"],
    calendarSystem: "Lunar",
    theme: { primary: '#52525b', secondary: '#71717a', accent: '#0e0e0eff' }
  },
  bahai: {
    greeting: "Alláh-u-Abhá",
    description: "Continue your family's Bahá'í journey and preserve your spiritual heritage. Honor the unity of mankind and strengthen your community bonds.",
    terminology: {
      familyTree: "Genealogy",
      religiousGuide: "Teacher",
      ceremony: "Devotional",
      community: "Community",
      heritage: "Unity"
    },
    practitionerTypes: ["Teacher", "Speaker"],
    calendarSystem: "Bahá'í",
    theme: { primary: '#0ea5e9', secondary: '#38bdf8', accent: '#a7f3d0' }
  }
};

const ReligionContext = createContext<ReligionContextType | undefined>(undefined);

interface ReligionProviderProps {
  children: ReactNode;
}

// Normalize code using RELIGIONS constant
function normalizeReligionCode(code?: string): Religion {
  if (!code) return 'universal';
  const lowerCode = code.trim().toLowerCase();

  // Direct mapping for already normalized values (e.g., "hindu", "muslim")
  const directMapping: Record<string, Religion> = {
    'hindu': 'hindu',
    'muslim': 'muslim',
    'sikh': 'sikh',
    'christian': 'christian',
    'buddhist': 'buddhist',
    'jain': 'jain',
    'parsi': 'parsi',
    'tribal': 'tribal',
    'bahai': 'bahai',
    'universal': 'universal',
    'none': 'universal',
    'other': 'universal'
  };

  // Check if it's already a normalized Religion type
  if (directMapping[lowerCode]) {
    return directMapping[lowerCode];
  }

  // API format mapping (e.g., "Hinduism", "Islam", "HINDUISM")
  const apiMapping: Record<string, Religion> = {
    'hinduism': 'hindu',
    'islam': 'muslim',
    'sikhism': 'sikh',
    'christianity': 'christian',
    'buddhism': 'buddhist',
    'jainism': 'jain',
    'zoroastrianism': 'parsi',
    'no_religion': 'universal',
    'no religion': 'universal'
  };

  if (apiMapping[lowerCode]) {
    return apiMapping[lowerCode];
  }

  // Try to match by code from RELIGIONS constant
  const foundByCode = RELIGIONS.find(
    r => r.code.toLowerCase() === lowerCode
  );
  if (foundByCode) {
    const result = apiMapping[foundByCode.code.toLowerCase()] || 'universal';
    return result;
  }

  // Try to match by name from RELIGIONS constant
  const foundByName = RELIGIONS.find(
    r => r.name.toLowerCase() === lowerCode
  );
  if (foundByName) {
    const result = apiMapping[foundByName.name.toLowerCase()] || 'universal';
    return result;
  }

  return 'universal';
}

export const ReligionProvider = ({ children }: ReligionProviderProps) => {
  const [religion, setReligionState] = useState<Religion>('universal');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedReligion = localStorage.getItem('familya_religion') as Religion;
      if (storedReligion && religionAdaptations[storedReligion]) {
        setReligionState(storedReligion);
      } else {
        setReligionState('universal');
      }
    } catch (error) {
      console.error("Failed to load religion from storage", error);
      setReligionState('universal');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Set religion by code from API response using RELIGIONS constant
  const setReligionByApi = (primaryReligion?: { code?: string }) => {
    const code = primaryReligion?.code;
    const normalized = normalizeReligionCode(code);
    setReligionState(normalized);
    localStorage.setItem('familya_religion', normalized);
  };

  const setReligion = (newReligion: Religion) => {
    if (religionAdaptations[newReligion]) {
      setReligionState(newReligion);
      localStorage.setItem('familya_religion', newReligion);
    }
  };

  const adaptation = religionAdaptations[religion] || religionAdaptations.universal;

  const value: ReligionContextType = {
    religion,
    adaptation,
    isLoading,
    setReligion,
    setReligionByApi
  };

  return <ReligionContext.Provider value={value}>{children}</ReligionContext.Provider>;
};

export const useReligion = () => {
  const context = useContext(ReligionContext);
  if (!context) {
    throw new Error('useReligion must be used within a ReligionProvider');
  }
  return context;
};

// Helper hook to get religion-specific dashboard cards
export const useReligionDashboardCards = () => {
  const { religion } = useReligion();

  const religionDashboardCards: Record<Religion, string[]> = {
    universal: ['familyTree', 'familyVault', 'recentRituals'],
    hindu: ['familyTree', 'recentRituals', 'nextRitual', 'familyVault', 'gotraExplorer', 'familyDeity'],
    muslim: ['familyTree', 'recentRituals', 'nextRitual', 'familyVault'],
    sikh: ['familyTree', 'recentRituals', 'nextRitual', 'familyVault'],
    christian: ['familyTree', 'recentRituals', 'nextRitual', 'familyVault'],
    buddhist: ['familyTree', 'recentRituals', 'nextRitual', 'familyVault'],
    jain: ['familyTree', 'recentRituals', 'nextRitual', 'familyVault'],
    parsi: ['familyTree', 'recentRituals', 'nextRitual', 'familyVault'],
    tribal: ['familyTree', 'recentRituals', 'nextRitual', 'familyVault'],
    bahai: ['familyTree', 'familyVault', 'recentRituals']
  };

  return religionDashboardCards[religion] || religionDashboardCards.universal;
};