import { DashboardCardData } from '@/components/dashboard/CardTemplates';
import { Trees, Calendar, Image, Users, MapPin, Heart, Clock, Search } from 'lucide-react';
import { Religion } from '@/contexts/ReligionContext';

// Sample data generator for dashboard cards
export const generateDashboardCards = (religion: Religion): DashboardCardData[] => {
  const baseCards: DashboardCardData[] = [
    {
      id: 'family-tree',
      type: 'stats',
      title: 'Family Tree',
      subtitle: 'Your lineage overview',
      icon: Trees,
      mainStat: { value: 26, label: 'Family Members' },
      secondaryStat: { value: 5, label: 'Generations' },
      footer: { text: 'Last updated: Today' },
      buttons: [
        { text: 'View Tree', variant: 'primary' },
        { text: 'Add Member', variant: 'secondary' }
      ]
    },
    {
      id: 'recent-rituals',
      type: 'list',
      title: 'Recent Rituals',
      subtitle: 'Completed ceremonies',
      icon: Calendar,
      count: '3 this month',
      items: [
        {
          title: 'Shraddh Ceremony',
          subtitle: 'Dashashwamedh Ghat',
          date: 'Oct 15, 2024',
          badge: { text: 'Completed', variant: 'secondary' }
        },
        {
          title: 'Tripindi Ritual',
          subtitle: 'Home ceremony',
          date: 'Sep 20, 2024',
          badge: { text: 'Completed', variant: 'secondary' }
        }
      ],
      viewAllAction: 'View All Rituals'
    },
    {
      id: 'family-vault',
      type: 'gallery',
      title: 'Family Vault',
      subtitle: 'Memories & documents',
      icon: Image,
      count: '24 items',
      items: [
        { title: 'Wedding Photo', type: 'photo' },
        { title: 'Birth Certificate', type: 'document' },
        { title: 'Family Video', type: 'video' }
      ],
      actions: [
        { text: 'Upload', variant: 'primary' },
        { text: 'View All', variant: 'secondary' }
      ]
    }
  ];

  // Add religion-specific cards
  if (religion === 'hindu') {
    baseCards.push(
      {
        id: 'gotra-explorer',
        type: 'info',
        title: 'Gotra Explorer',
        subtitle: 'Your lineage heritage',
        icon: MapPin,
        mainInfo: { label: 'Your Gotra', value: 'Bharadwaj', highlight: true },
        details: [
          { label: 'Regions', value: 'Prayagraj, Rewa' },
          { label: 'Connections', value: '6 matches' }
        ],
        buttons: [
          { text: 'View Map', variant: 'primary' },
          { text: 'Find Matches', variant: 'secondary' }
        ]
      },
      {
        id: 'family-deity',
        type: 'info',
        title: 'Family Deity',
        subtitle: 'Kuldevi worship',
        icon: Heart,
        mainInfo: { label: 'Kuldevi', value: 'Mahalakshmi', highlight: true },
        details: [
          { label: 'Temple', value: 'Kolhapur' },
          { label: 'Festival', value: 'Navratri' }
        ],
        buttons: [
          { text: 'Temple Info', variant: 'primary' }
        ]
      }
    );
  }

  // Add upcoming ritual card
  baseCards.push({
    id: 'upcoming-ritual',
    type: 'status',
    title: 'Upcoming Ritual',
    subtitle: 'Next ceremony',
    icon: Clock,
    status: {
      text: 'Diwali Puja',
      date: 'Nov 1, 2024',
      time: '6:00 PM',
      location: 'Home',
      contact: 'Pandit Rajesh Sharma'
    },
    badge: { text: 'Confirmed', color: 'green' },
    actions: [
      { text: 'View Details', variant: 'primary' },
      { text: 'Reschedule', variant: 'outline' }
    ]
  });

  // Add find lost family card
  baseCards.push({
    id: 'find-lost-family',
    type: 'info',
    title: 'Find Lost Family',
    subtitle: 'Reconnect with relatives',
    icon: Search,
    mainInfo: { label: 'Search Criteria', value: 'Sharma surname' },
    details: [
      { label: 'Potential Matches', value: '12 found' },
      { label: 'Verified Connections', value: '3 confirmed' }
    ],
    sections: [
      { 
        title: 'Recent Match', 
        value: 'Priya Sharma, Delhi', 
        action: 'Connect',
      }
    ],
    buttons: [
      { text: 'Advanced Search', variant: 'primary' }
    ]
  });

  return baseCards;
};

// Religion-specific card configurations
export const religionDashboardCards: Record<Religion, string[]> = {
  universal: ['family-tree', 'family-vault', 'recent-rituals'],
  hindu: ['family-tree', 'recent-rituals', 'upcoming-ritual', 'family-vault', 'gotra-explorer', 'family-deity', 'find-lost-family'],
  muslim: ['family-tree', 'recent-rituals', 'upcoming-ritual', 'family-vault', 'find-lost-family'],
  sikh: ['family-tree', 'recent-rituals', 'upcoming-ritual', 'family-vault', 'find-lost-family'],
  christian: ['family-tree', 'recent-rituals', 'upcoming-ritual', 'family-vault', 'find-lost-family'],
  buddhist: ['family-tree', 'recent-rituals', 'upcoming-ritual', 'family-vault', 'find-lost-family'],
  jain: ['family-tree', 'recent-rituals', 'upcoming-ritual', 'family-vault', 'find-lost-family'],
  parsi: ['family-tree', 'recent-rituals', 'upcoming-ritual', 'family-vault', 'find-lost-family'],
  tribal: ['family-tree', 'recent-rituals', 'upcoming-ritual', 'family-vault', 'find-lost-family']
};

// Filter cards by religion
export const getDashboardCardsForReligion = (religion: Religion): DashboardCardData[] => {
  const allCards = generateDashboardCards(religion);
  const allowedCardIds = religionDashboardCards[religion] || religionDashboardCards.universal;
  
  return allCards.filter(card => allowedCardIds.includes(card.id));
};