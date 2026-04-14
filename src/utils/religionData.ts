// Utility for getting religion-specific data for widgets

export type Religion = 'hindu' | 'muslim' | 'christian' | 'sikh' | 'jain' | 'buddhist' | 'universal' | 'parsi' | 'tribal' | 'bahai';

// Import hero images from assets
import heritageHero from '@/assets/heritage-hero.jpg';
import hinduHero from '@/assets/hero-hindu.jpg';
import islamicHero from '@/assets/hero-islamic.jpg';
import sikhHero from '@/assets/sikh-hero.jpg';
import christianHero from '@/assets/hero-christian.jpg';
import buddhistHero from '@/assets/buddhist-hero.jpg';
import jainHero from '@/assets/jain-hero.jpg';
import universalHero from '@/assets/universal-hero.jpg';
import parsiHero from '@/assets/parsi-hero.jpg';
import tribalHero from '@/assets/tribal-hero.jpg';
import bahaiHero from '@/assets/bahai-hero.jpg';

// Religion-specific background images mapping for hero sections
export const RELIGION_BACKGROUNDS: Record<Religion, string> = {
  universal: universalHero,
  hindu: hinduHero,
  muslim: islamicHero,
  sikh: sikhHero,
  christian: christianHero,
  buddhist: buddhistHero,
  jain: jainHero,
  parsi: parsiHero,
  tribal: tribalHero,
  bahai: bahaiHero
};

export interface FaithPractice {
  name: string;
  completed: boolean;
  icon: string;
}

export interface CommunityDiscussion {
  title: string;
  replies: number;
  likes: number;
  category: string;
}

export interface FamilyTreeData {
  members: number;
  generations: number;
  verifiedRecords: number;
  latestAddition: string;
}

export interface CommunityData {
  activeMembers: number;
  newTopics: number;
  discussions: CommunityDiscussion[];
}

export interface FaithTrackerData {
  practices: FaithPractice[];
  title: string;
}

export interface Alert {
  title: string;
  message: string;
  type: 'urgent' | 'info' | 'positive';
  icon: string;
  time: string;
}

export interface AlertsData {
  alerts: Alert[];
  notificationCount: number;
}

export interface Course {
  title: string;
  progress: number;
  color: string;
}

export interface LearningData {
  courses: Course[];
  certificatesEarned: number;
  certificateNames: string;
}

export interface Ritual {
  title: string;
  date: string;
  status: 'completed' | 'documented';
}

export interface RecentRitualsData {
  rituals: Ritual[];
}

export interface UpcomingRitualData {
  title: string;
  daysUntil: number;
  location: string;
  locationDistance: string;
  leader: string;
  leaderTitle: string;
}

export interface Memory {
  title: string;
  year: string;
  type: 'photo' | 'video' | 'audio';
  icon: string;
}

export interface VaultData {
  memories: Memory[];
  totalMemories: number;
}

export const getReligionFromStorage = (): Religion => {
  if (typeof window !== 'undefined') {
    const religion = localStorage.getItem('familya_religion') as Religion;
    // Validate that the religion is one of our supported types
    const validReligions: Religion[] = ['hindu', 'muslim', 'christian', 'sikh', 'jain', 'buddhist', 'universal'];
    return validReligions.includes(religion) ? religion : 'universal';
  }
  return 'universal';
};

export const getFamilyTreeData = (religion: Religion): FamilyTreeData => {
  const data: Record<Religion, FamilyTreeData> = {
    hindu: {
      members: 26,
      generations: 5,
      verifiedRecords: 9,
      latestAddition: "Amina Bibi (1834) - Great Grandmother",
    },
    muslim: {
      members: 32,
      generations: 6,
      verifiedRecords: 12,
      latestAddition: "Abdul Rahman (1822) - Great Grandfather",
    },
    christian: {
      members: 28,
      generations: 4,
      verifiedRecords: 15,
      latestAddition: "Mary Elizabeth (1845) - Great Grandmother",
    },
    sikh: {
      members: 24,
      generations: 5,
      verifiedRecords: 11,
      latestAddition: "Sardar Singh (1820) - Great Grandfather",
    },
    jain: {
      members: 22,
      generations: 7,
      verifiedRecords: 8,
      latestAddition: "Sheth Mohanlal (1838) - Great Grandfather",
    },
    buddhist: {
      members: 30,
      generations: 6,
      verifiedRecords: 13,
      latestAddition: "Thich Minh An (1825) - Great Grandfather",
    },
    universal: {
      members: 18,
      generations: 4,
      verifiedRecords: 6,
      latestAddition: "Eleanor Thompson (1842) - Great Grandmother",
    },
    parsi: {
      members: 20,
      generations: 5,
      verifiedRecords: 10,
      latestAddition: "Feroze Dadabhoy (1830) - Great Grandfather",
    },
    tribal: {
      members: 25,
      generations: 6,
      verifiedRecords: 8,
      latestAddition: "Chief Kanu (1815) - Great Grandfather",
    },
    bahai: {
      members: 19,
      generations: 4,
      verifiedRecords: 7,
      latestAddition: "Mirza Abbas (1835) - Great Grandfather",
    }
  };

  return data[religion];
};

export const getCommunityData = (religion: Religion): CommunityData => {
  const data: Record<Religion, CommunityData> = {
    hindu: {
      activeMembers: 156,
      newTopics: 23,
      discussions: [
        { title: "How to document family traditions?", replies: 12, likes: 8, category: "Heritage" },
        { title: "Finding lost ancestral records?", replies: 24, likes: 15, category: "Genealogy" },
        { title: "Traditional rituals in modern times?", replies: 18, likes: 11, category: "Culture" }
      ]
    },
    muslim: {
      activeMembers: 142,
      newTopics: 18,
      discussions: [
        { title: "Preserving Islamic genealogy?", replies: 15, likes: 12, category: "Heritage" },
        { title: "Family Quran documentation?", replies: 20, likes: 18, category: "Religious Text" },
        { title: "Hajj pilgrimage family history?", replies: 14, likes: 9, category: "Pilgrimage" }
      ]
    },
    christian: {
      activeMembers: 134,
      newTopics: 21,
      discussions: [
        { title: "Church records research tips?", replies: 19, likes: 14, category: "Heritage" },
        { title: "Biblical family lineages?", replies: 16, likes: 11, category: "Scripture" },
        { title: "Mission work family history?", replies: 22, likes: 17, category: "Ministry" }
      ]
    },
    sikh: {
      activeMembers: 128,
      newTopics: 16,
      discussions: [
        { title: "Gurdwara historical records?", replies: 13, likes: 10, category: "Heritage" },
        { title: "Sikh warrior lineage?", replies: 25, likes: 20, category: "History" },
        { title: "Langar tradition documentation?", replies: 17, likes: 12, category: "Culture" }
      ]
    },
    jain: {
      activeMembers: 118,
      newTopics: 14,
      discussions: [
        { title: "Jain temple inscriptions?", replies: 11, likes: 8, category: "Heritage" },
        { title: "Tirthankara family connections?", replies: 18, likes: 13, category: "Spiritual" },
        { title: "Jain manuscript preservation?", replies: 15, likes: 11, category: "Culture" }
      ]
    },
    buddhist: {
      activeMembers: 145,
      newTopics: 19,
      discussions: [
        { title: "Monastery records research?", replies: 16, likes: 12, category: "Heritage" },
        { title: "Buddhist lineage traditions?", replies: 21, likes: 16, category: "Spiritual" },
        { title: "Dharma transmission history?", replies: 19, likes: 14, category: "Teaching" }
      ]
    },
    universal: {
      activeMembers: 98,
      newTopics: 12,
      discussions: [
        { title: "Cultural heritage preservation?", replies: 14, likes: 10, category: "Heritage" },
        { title: "Secular family traditions?", replies: 18, likes: 13, category: "Culture" },
        { title: "Community service projects?", replies: 16, likes: 11, category: "Community" }
      ]
    },
    parsi: {
      activeMembers: 112,
      newTopics: 15,
      discussions: [
        { title: "Fire temple heritage records?", replies: 12, likes: 9, category: "Heritage" },
        { title: "Zoroastrian lineage documentation?", replies: 17, likes: 13, category: "Genealogy" },
        { title: "Navjote ceremony traditions?", replies: 14, likes: 10, category: "Culture" }
      ]
    },
    tribal: {
      activeMembers: 105,
      newTopics: 13,
      discussions: [
        { title: "Preserving oral traditions?", replies: 15, likes: 11, category: "Heritage" },
        { title: "Tribal ancestry documentation?", replies: 19, likes: 14, category: "Genealogy" },
        { title: "Sacred ceremonies preservation?", replies: 16, likes: 12, category: "Culture" }
      ]
    },
    bahai: {
      activeMembers: 95,
      newTopics: 11,
      discussions: [
        { title: "Bahá'í family history records?", replies: 13, likes: 10, category: "Heritage" },
        { title: "Unity in diversity practices?", replies: 17, likes: 13, category: "Culture" },
        { title: "Devotional gathering stories?", replies: 15, likes: 11, category: "Community" }
      ]
    }
  };

  return data[religion];
};

export const getFaithTrackerData = (religion: Religion): FaithTrackerData => {
  const data: Record<Religion, FaithTrackerData> = {
    hindu: {
      title: "Heritage Tracker",
      practices: [
        { name: "Morning Prayer", completed: true, icon: "sun" },
        { name: "Scripture Reading", completed: false, icon: "book" },
        { name: "Devotional Count", completed: true, icon: "heart" },
        { name: "Charity Given", completed: true, icon: "dollar-sign" },
        { name: "Evening Prayer", completed: false, icon: "moon" }
      ]
    },
    muslim: {
      title: "Faith Tracker",
      practices: [
        { name: "Fajr Prayer", completed: true, icon: "sun" },
        { name: "Quran Reading", completed: true, icon: "book" },
        { name: "Dhikr Count", completed: false, icon: "heart" },
        { name: "Zakat Given", completed: true, icon: "dollar-sign" },
        { name: "Maghrib Prayer", completed: false, icon: "moon" }
      ]
    },
    christian: {
      title: "Faith Tracker",
      practices: [
        { name: "Morning Devotion", completed: true, icon: "sun" },
        { name: "Bible Reading", completed: false, icon: "book" },
        { name: "Prayer Time", completed: true, icon: "heart" },
        { name: "Tithe Given", completed: true, icon: "dollar-sign" },
        { name: "Evening Prayer", completed: false, icon: "moon" }
      ]
    },
    sikh: {
      title: "Faith Tracker",
      practices: [
        { name: "Morning Simran", completed: true, icon: "sun" },
        { name: "Gurbani Reading", completed: false, icon: "book" },
        { name: "Naam Jaap", completed: true, icon: "heart" },
        { name: "Dasvandh Given", completed: true, icon: "dollar-sign" },
        { name: "Evening Kirtan", completed: false, icon: "moon" }
      ]
    },
    jain: {
      title: "Faith Tracker",
      practices: [
        { name: "Morning Puja", completed: true, icon: "sun" },
        { name: "Sutra Reading", completed: false, icon: "book" },
        { name: "Meditation", completed: true, icon: "heart" },
        { name: "Dana Given", completed: true, icon: "dollar-sign" },
        { name: "Evening Aarti", completed: false, icon: "moon" }
      ]
    },
    buddhist: {
      title: "Dharma Tracker",
      practices: [
        { name: "Morning Meditation", completed: true, icon: "sun" },
        { name: "Sutra Study", completed: false, icon: "book" },
        { name: "Mindfulness", completed: true, icon: "heart" },
        { name: "Dana Offering", completed: true, icon: "dollar-sign" },
        { name: "Evening Chanting", completed: false, icon: "moon" }
      ]
    },
    universal: {
      title: "Life Tracker",
      practices: [
        { name: "Morning Reflection", completed: true, icon: "sun" },
        { name: "Learning", completed: false, icon: "book" },
        { name: "Gratitude Practice", completed: true, icon: "heart" },
        { name: "Giving Back", completed: true, icon: "dollar-sign" },
        { name: "Evening Journaling", completed: false, icon: "moon" }
      ]
    },
    parsi: {
      title: "Faith Tracker",
      practices: [
        { name: "Morning Kusti Prayer", completed: true, icon: "sun" },
        { name: "Avesta Reading", completed: false, icon: "book" },
        { name: "Fire Temple Visit", completed: true, icon: "heart" },
        { name: "Charity Given", completed: true, icon: "dollar-sign" },
        { name: "Evening Prayer", completed: false, icon: "moon" }
      ]
    },
    tribal: {
      title: "Spirit Tracker",
      practices: [
        { name: "Morning Ritual", completed: true, icon: "sun" },
        { name: "Ancestral Stories", completed: false, icon: "book" },
        { name: "Nature Connection", completed: true, icon: "heart" },
        { name: "Community Giving", completed: true, icon: "dollar-sign" },
        { name: "Evening Ceremony", completed: false, icon: "moon" }
      ]
    },
    bahai: {
      title: "Faith Tracker",
      practices: [
        { name: "Morning Prayer", completed: true, icon: "sun" },
        { name: "Sacred Writings", completed: false, icon: "book" },
        { name: "Unity Practice", completed: true, icon: "heart" },
        { name: "Service to Humanity", completed: true, icon: "dollar-sign" },
        { name: "Evening Reflection", completed: false, icon: "moon" }
      ]
    }
  };

  return data[religion];
};

export const getAlertsData = (religion: Religion): AlertsData => {
  const data: Record<Religion, AlertsData> = {
    hindu: {
      notificationCount: 3,
      alerts: [
        { title: "Heritage Documentation Reminder", message: "Your family history documentation is due this month", type: "urgent", icon: "clock", time: "2 hours ago" },
        { title: "Family Tree Update", message: "You added 4 new family members this week – review them in Tree", type: "info", icon: "users", time: "1 day ago" },
        { title: "Story Appreciation", message: "The story 'A Grandfather's Pilgrimage' was liked by 6 relatives", type: "positive", icon: "heart", time: "3 days ago" }
      ]
    },
    muslim: {
      notificationCount: 4,
      alerts: [
        { title: "Family Quran Documentation", message: "Update your family's Quranic lineage this month", type: "urgent", icon: "clock", time: "1 hour ago" },
        { title: "Genealogy Progress", message: "5 new family connections added to your Islamic heritage tree", type: "info", icon: "users", time: "2 days ago" },
        { title: "Hajj Story Shared", message: "Your grandfather's Hajj journey story received 8 appreciations", type: "positive", icon: "heart", time: "4 days ago" }
      ]
    },
    christian: {
      notificationCount: 2,
      alerts: [
        { title: "Church Records Update", message: "Complete your baptismal records documentation", type: "urgent", icon: "clock", time: "3 hours ago" },
        { title: "Family Bible Addition", message: "3 new entries added to family Bible genealogy", type: "info", icon: "users", time: "1 day ago" },
        { title: "Mission Story Loved", message: "Family mission work story appreciated by 12 members", type: "positive", icon: "heart", time: "2 days ago" }
      ]
    },
    sikh: {
      notificationCount: 3,
      alerts: [
        { title: "Gurdwara Records Reminder", message: "Update your family's Gurdwara heritage documentation", type: "urgent", icon: "clock", time: "4 hours ago" },
        { title: "Warrior Lineage Added", message: "2 new Sikh warrior ancestors added to your tree", type: "info", icon: "users", time: "3 days ago" },
        { title: "Langar Story Shared", message: "Your family's langar tradition story got 9 likes", type: "positive", icon: "heart", time: "5 days ago" }
      ]
    },
    jain: {
      notificationCount: 2,
      alerts: [
        { title: "Temple Inscription Study", message: "Review and document family temple inscriptions", type: "urgent", icon: "clock", time: "2 hours ago" },
        { title: "Manuscript Preservation", message: "4 ancient family manuscripts digitized successfully", type: "info", icon: "users", time: "2 days ago" },
        { title: "Spiritual Journey", message: "Your family's Tirthankara connection story valued by 7 readers", type: "positive", icon: "heart", time: "6 days ago" }
      ]
    },
    buddhist: {
      notificationCount: 3,
      alerts: [
        { title: "Monastery Records Update", message: "Complete your family's monastery heritage documentation", type: "urgent", icon: "clock", time: "1 hour ago" },
        { title: "Dharma Lineage Added", message: "3 new dharma transmission records added to tree", type: "info", icon: "users", time: "1 day ago" },
        { title: "Meditation Legacy", message: "Family meditation practice story appreciated by 10 readers", type: "positive", icon: "heart", time: "3 days ago" }
      ]
    },
    universal: {
      notificationCount: 2,
      alerts: [
        { title: "Heritage Documentation", message: "Complete your family's cultural heritage documentation", type: "urgent", icon: "clock", time: "2 hours ago" },
        { title: "Family Story Shared", message: "Your family tradition story received 8 appreciations", type: "positive", icon: "heart", time: "1 day ago" }
      ]
    },
    parsi: {
      notificationCount: 3,
      alerts: [
        { title: "Fire Temple Records", message: "Update your Zoroastrian family heritage documentation", type: "urgent", icon: "clock", time: "3 hours ago" },
        { title: "Navjote Ceremony Added", message: "2 new family initiation records added to tree", type: "info", icon: "users", time: "2 days ago" },
        { title: "Heritage Story Appreciated", message: "Fire temple legacy story received 11 likes", type: "positive", icon: "heart", time: "4 days ago" }
      ]
    },
    tribal: {
      notificationCount: 3,
      alerts: [
        { title: "Oral Tradition Recording", message: "Preserve ancestral stories through audio documentation", type: "urgent", icon: "clock", time: "1 hour ago" },
        { title: "Ancestral Line Extended", message: "3 new tribal ancestors documented in your tree", type: "info", icon: "users", time: "3 days ago" },
        { title: "Sacred Ceremony Story", message: "Traditional ceremony story appreciated by 9 members", type: "positive", icon: "heart", time: "5 days ago" }
      ]
    },
    bahai: {
      notificationCount: 2,
      alerts: [
        { title: "Devotional Records Update", message: "Document your family's Bahá'í devotional heritage", type: "urgent", icon: "clock", time: "2 hours ago" },
        { title: "Unity Story Shared", message: "Family unity practice story valued by 10 readers", type: "positive", icon: "heart", time: "2 days ago" }
      ]
    }
  };

  return data[religion];
};

export const getLearningData = (religion: Religion): LearningData => {
  const data: Record<Religion, LearningData> = {
    hindu: {
      certificatesEarned: 2,
      certificateNames: "Heritage History & Ritual Fundamentals",
      courses: [
        { title: "Understanding Vedic Traditions", progress: 60, color: "bg-primary" },
        { title: "Hindu Heritage & Customs", progress: 45, color: "bg-primary-glow" },
        { title: "Family Naming in Sanskrit", progress: 30, color: "bg-muted" }
      ]
    },
    muslim: {
      certificatesEarned: 3,
      certificateNames: "Islamic Heritage & Quranic Studies",
      courses: [
        { title: "Understanding Islamic Traditions", progress: 75, color: "bg-primary" },
        { title: "Quranic Family Lineages", progress: 55, color: "bg-primary-glow" },
        { title: "Islamic Calligraphy Heritage", progress: 40, color: "bg-muted" }
      ]
    },
    christian: {
      certificatesEarned: 2,
      certificateNames: "Christian Heritage & Biblical Studies",
      courses: [
        { title: "Understanding Biblical Traditions", progress: 65, color: "bg-primary" },
        { title: "Christian Heritage & Customs", progress: 50, color: "bg-primary-glow" },
        { title: "Church History & Family Roles", progress: 35, color: "bg-muted" }
      ]
    },
    sikh: {
      certificatesEarned: 2,
      certificateNames: "Sikh Heritage & Gurbani Studies",
      courses: [
        { title: "Understanding Sikh Traditions", progress: 70, color: "bg-primary" },
        { title: "Gurbani Heritage & Music", progress: 48, color: "bg-primary-glow" },
        { title: "Sikh Warrior History", progress: 25, color: "bg-muted" }
      ]
    },
    jain: {
      certificatesEarned: 1,
      certificateNames: "Jain Philosophy & Heritage Studies",
      courses: [
        { title: "Understanding Jain Philosophy", progress: 58, color: "bg-primary" },
        { title: "Jain Heritage & Manuscripts", progress: 42, color: "bg-primary-glow" },
        { title: "Tirthankara Teachings", progress: 28, color: "bg-muted" }
      ]
    },
    buddhist: {
      certificatesEarned: 3,
      certificateNames: "Buddhist Philosophy & Dharma Studies",
      courses: [
        { title: "Understanding Buddhist Philosophy", progress: 80, color: "bg-primary" },
        { title: "Dharma Transmission Heritage", progress: 62, color: "bg-primary-glow" },
        { title: "Meditation Lineage Studies", progress: 45, color: "bg-muted" }
      ]
    },
    universal: {
      certificatesEarned: 1,
      certificateNames: "Cultural Heritage & Family History",
      courses: [
        { title: "Family History Research", progress: 65, color: "bg-primary" },
        { title: "Cultural Documentation", progress: 40, color: "bg-primary-glow" },
        { title: "Genealogy Methods", progress: 25, color: "bg-muted" }
      ]
    },
    parsi: {
      certificatesEarned: 2,
      certificateNames: "Zoroastrian Heritage & Avesta Studies",
      courses: [
        { title: "Understanding Zoroastrian Philosophy", progress: 68, color: "bg-primary" },
        { title: "Fire Temple Heritage & Rituals", progress: 52, color: "bg-primary-glow" },
        { title: "Avesta & Ancient Texts", progress: 38, color: "bg-muted" }
      ]
    },
    tribal: {
      certificatesEarned: 1,
      certificateNames: "Oral Traditions & Ancestral Wisdom",
      courses: [
        { title: "Preserving Oral History", progress: 55, color: "bg-primary" },
        { title: "Tribal Heritage & Customs", progress: 43, color: "bg-primary-glow" },
        { title: "Nature-Based Spiritual Practices", progress: 32, color: "bg-muted" }
      ]
    },
    bahai: {
      certificatesEarned: 2,
      certificateNames: "Unity Principles & Baha'i Writings",
      courses: [
        { title: "Understanding Baha'i Faith", progress: 72, color: "bg-primary" },
        { title: "Unity in Diversity Principles", progress: 58, color: "bg-primary-glow" },
        { title: "Service to Humanity Studies", progress: 41, color: "bg-muted" }
      ]
    }
  };

  return data[religion];
};

export const getRecentRitualsData = (religion: Religion): RecentRitualsData => {
  const data: Record<Religion, RecentRitualsData> = {
    hindu: {
      rituals: [
        { title: "Pooja Offering", date: "Jul 15, 2024",  status: "completed" },
        { title: "Hawan Ceremony", date: "Aug 01, 2024", status: "completed" },
        { title: "Abhishek Ritual", date: "June 2023", status: "documented" },
        { title: "Sankat Mochan Ritual", date: "June 2023", status: "documented" },
        { title: "Abhishek Ritual", date: "June 2023", status: "documented" },
        { title: "Abhishek Ritual", date: "June 2023", status: "documented" },
        { title: "Abhishek Ritual", date: "June 2023", status: "documented" },  
        { title: "Abhishek Ritual", date: "June 2023", status: "documented" }

      ]
    },
    muslim: {
      rituals: [
        { title: "Eid Celebration", date: "Apr 21, 2024", status: "completed" },
        { title: "Quran Khatm", date: "Jul 28, 2024", status: "completed" },
        { title: "Hajj Pilgrimage", date: "June 2023", status: "documented" }
      ]
    },
    christian: {
      rituals: [
        { title: "Easter Service", date: "Mar 31, 2024", status: "completed" },
        { title: "Christmas Mass", date: "Dec 25, 2023", status: "completed" },
        { title: "Baptism Ceremony", date: "May 2023", status: "documented" }
      ]
    },
    sikh: {
      rituals: [
        { title: "Vaisakhi Celebration", date: "Apr 13, 2024", status: "completed" },
        { title: "Gurdwara Seva", date: "Aug 05, 2024", status: "completed" },
        { title: "Langar Preparation", date: "July 2023", status: "documented" }
      ]
    },
    jain: {
      rituals: [
        { title: "Paryushan Festival", date: "Aug 31, 2024", status: "completed" },
        { title: "Temple Puja", date: "Jul 20, 2024", status: "completed" },
        { title: "Meditation Retreat", date: "June 2023", status: "documented" }
      ]
    },
    buddhist: {
      rituals: [
        { title: "Vesak Day", date: "May 23, 2024", status: "completed" },
        { title: "Meditation Session", date: "Aug 10, 2024", status: "completed" },
        { title: "Dharma Teaching", date: "July 2023", status: "documented" }
      ]
    },
    universal: {
      rituals: [
        { title: "Family Reunion", date: "Jul 20, 2024", status: "completed" },
        { title: "Cultural Festival", date: "Aug 15, 2024", status: "completed" },
        { title: "Heritage Day", date: "June 2023", status: "documented" }
      ]
    },
    parsi: {
      rituals: [
        { title: "Navjote Ceremony", date: "Jul 08, 2024", status: "completed" },
        { title: "Fire Temple Prayer", date: "Aug 03, 2024", status: "completed" },
        { title: "Nowruz Celebration", date: "March 2023", status: "documented" }
      ]
    },
    tribal: {
      rituals: [
        { title: "Harvest Festival", date: "Jul 22, 2024", status: "completed" },
        { title: "Ancestral Worship", date: "Aug 12, 2024", status: "completed" },
        { title: "Initiation Ceremony", date: "June 2023", status: "documented" }
      ]
    },
    bahai: {
      rituals: [
        { title: "Nineteen Day Feast", date: "Jul 18, 2024", status: "completed" },
        { title: "Devotional Gathering", date: "Aug 07, 2024", status: "completed" },
        { title: "Ridvan Festival", date: "April 2023", status: "documented" }
      ]
    }
  };

  return data[religion];
};

export const getUpcomingRitualData = (religion: Religion): UpcomingRitualData => {
  const data: Record<Religion, UpcomingRitualData> = {
    hindu: {
      title: "Diwali Celebration",
      daysUntil: 12,
      location: "Kashi Vishwanath Temple",
      locationDistance: "15 min walk from home",
      leader: "Pandit Rajesh Kumar",
      leaderTitle: "Leading the ceremony"
    },
    muslim: {
      title: "Eid al-Fitr",
      daysUntil: 8,
      location: "Central Mosque",
      locationDistance: "10 min drive from home",
      leader: "Imam Abdullah Rahman",
      leaderTitle: "Leading the prayers"
    },
    christian: {
      title: "Christmas Day",
      daysUntil: 15,
      location: "St. Mary's Cathedral",
      locationDistance: "5 min walk from home",
      leader: "Father Michael",
      leaderTitle: "Conducting the service"
    },
    sikh: {
      title: "Guru Nanak Jayanti",
      daysUntil: 20,
      location: "Golden Temple Gurdwara",
      locationDistance: "20 min drive from home",
      leader: "Granthi Singh",
      leaderTitle: "Leading the kirtan"
    },
    jain: {
      title: "Mahavir Jayanti",
      daysUntil: 18,
      location: "Jain Mandir",
      locationDistance: "12 min walk from home",
      leader: "Acharya Pradeep",
      leaderTitle: "Leading the prayers"
    },
    buddhist: {
      title: "Buddha Purnima",
      daysUntil: 25,
      location: "Buddhist Monastery",
      locationDistance: "25 min drive from home",
      leader: "Venerable Thich Minh",
      leaderTitle: "Leading the meditation"
    },
    universal: {
      title: "Cultural Heritage Day",
      daysUntil: 10,
      location: "Community Center",
      locationDistance: "8 min walk from home",
      leader: "Sarah Thompson",
      leaderTitle: "Event Coordinator"
    },
    parsi: {
      title: "Khordad Sal Celebration",
      daysUntil: 14,
      location: "Udvada Fire Temple",
      locationDistance: "18 min drive from home",
      leader: "Ervad Rustom Dastur",
      leaderTitle: "Leading the prayers"
    },
    tribal: {
      title: "Spirit Dance Ceremony",
      daysUntil: 9,
      location: "Sacred Grove",
      locationDistance: "30 min walk from home",
      leader: "Chief Elder Mboko",
      leaderTitle: "Leading the ritual"
    },
    bahai: {
      title: "Ayyam-i-Ha Celebration",
      daysUntil: 16,
      location: "Baha'i Center",
      locationDistance: "12 min drive from home",
      leader: "Assembly Member Leila",
      leaderTitle: "Organizing the gathering"
    }
  };

  return data[religion];
};

export const getVaultData = (religion: Religion): VaultData => {
  const data: Record<Religion, VaultData> = {
    hindu: {
      totalMemories: 53,
      memories: [
        { title: "Heritage Family Photo", year: "2020", type: "photo", icon: "camera" },
        { title: "Hawan Ceremony", year: "2023", type: "video", icon: "video" },
        { title: "Grandma's Bhajan Recording", year: "2019", type: "audio", icon: "music" }
      ]
    },
    muslim: {
      totalMemories: 48,
      memories: [
        { title: "Family Eid Celebration", year: "2021", type: "photo", icon: "camera" },
        { title: "Hajj Pilgrimage Video", year: "2022", type: "video", icon: "video" },
        { title: "Quran Recitation Recording", year: "2020", type: "audio", icon: "music" }
      ]
    },
    christian: {
      totalMemories: 42,
      memories: [
        { title: "Christmas Family Gathering", year: "2021", type: "photo", icon: "camera" },
        { title: "Easter Service Recording", year: "2023", type: "video", icon: "video" },
        { title: "Church Choir Performance", year: "2019", type: "audio", icon: "music" }
      ]
    },
    sikh: {
      totalMemories: 39,
      memories: [
        { title: "Vaisakhi Celebration", year: "2022", type: "photo", icon: "camera" },
        { title: "Gurdwara Kirtan", year: "2023", type: "video", icon: "video" },
        { title: "Gurbani Shabad Recording", year: "2020", type: "audio", icon: "music" }
      ]
    },
    jain: {
      totalMemories: 35,
      memories: [
        { title: "Paryushan Festival Photo", year: "2021", type: "photo", icon: "camera" },
        { title: "Temple Puja Ceremony", year: "2023", type: "video", icon: "video" },
        { title: "Jain Stotra Recording", year: "2019", type: "audio", icon: "music" }
      ]
    },
    buddhist: {
      totalMemories: 46,
      memories: [
        { title: "Vesak Day Celebration", year: "2022", type: "photo", icon: "camera" },
        { title: "Meditation Retreat", year: "2023", type: "video", icon: "video" },
        { title: "Dharma Teaching Audio", year: "2020", type: "audio", icon: "music" }
      ]
    },
    universal: {
      totalMemories: 32,
      memories: [
        { title: "Family Heritage Photo", year: "2021", type: "photo", icon: "camera" },
        { title: "Cultural Festival", year: "2023", type: "video", icon: "video" },
        { title: "Grandmother's Stories", year: "2019", type: "audio", icon: "music" }
      ]
    },
    parsi: {
      totalMemories: 44,
      memories: [
        { title: "Navjote Ceremony Photo", year: "2021", type: "photo", icon: "camera" },
        { title: "Fire Temple Ritual", year: "2023", type: "video", icon: "video" },
        { title: "Avesta Prayer Recording", year: "2020", type: "audio", icon: "music" }
      ]
    },
    tribal: {
      totalMemories: 37,
      memories: [
        { title: "Ancestral Dance Photo", year: "2022", type: "photo", icon: "camera" },
        { title: "Sacred Ceremony Video", year: "2023", type: "video", icon: "video" },
        { title: "Elder's Oral History", year: "2019", type: "audio", icon: "music" }
      ]
    },
    bahai: {
      totalMemories: 34,
      memories: [
        { title: "Unity Celebration Photo", year: "2021", type: "photo", icon: "camera" },
        { title: "Devotional Gathering", year: "2023", type: "video", icon: "video" },
        { title: "Sacred Writings Reading", year: "2020", type: "audio", icon: "music" }
      ]
    }
  };

  return data[religion];
};