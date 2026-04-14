import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Bell, BookOpen } from 'lucide-react';
import { ReligionAdaptation, useReligion } from '@/contexts/ReligionContext';

// 1. Define the props the component will accept
interface DashboardBannerProps {
  userName?: string;
  greeting?: string;
  terminology?: ReligionAdaptation['terminology'];
  // These can be wired up to real data later
  todayRitualSummary?: string;
  totalPendingRequests?: number;
  upcomingFestival?: string;
  daysToFestival?: number;
}

// Use the props in the component, with safe defaults
const DashboardBanner = (props: DashboardBannerProps) => {
  // --- DIAGNOSTIC LOGGING ---
  // This will show us exactly what props are arriving from Dashboard.tsx

  const { religion } = useReligion();
  const currentReligion = religion || 'universal';

  const {
    userName, // We will check if this is undefined
    greeting = "Welcome",
    terminology = { familyTree: "Records", ceremony: "Ritual", heritage: "Heritage", religiousGuide: "Guide", community: "Community" },
    todayRitualSummary = "No rituals today",
    totalPendingRequests = 0,
    upcomingFestival = "Next Festival",
    daysToFestival = 0
  } = props;

  // --- LOCALSTORAGE WORKAROUND ---
  // This state will hold the name read directly from storage.
  const [localUserName, setLocalUserName] = useState('');

  useEffect(() => {
    // This is a temporary fix to get the name on screen.
    try {
      const storedUser = localStorage.getItem('familya_user');
      if (storedUser) {
        const userObject = JSON.parse(storedUser);
        setLocalUserName(userObject.name || '');
      }
    } catch (e) {
      console.error(e);
    }
  }, []); // The empty array means this runs only once when the component mounts.

  // Process the greeting from props
  console.log("Greeting prop:", greeting);
  const personalizedGreeting = greeting.split('!')[0];

  const displayName = userName || localUserName || 'Guide';

  // Helper function to render greeting with colored FamilyaConnect
  const renderGreeting = () => {
    const greetingText = personalizedGreeting.trim();

    // For universal theme, show "Welcome to FamilyaConnect" with colors
    if (currentReligion === 'universal') {
      return (
        <>
          Welcome to{' '}
          <span style={{ color: '#468b78' }}>Familya</span>
          <span style={{ color: '#75b829ff' }}>Connect</span>
        </>
      );
    }

    // Check if greeting contains FamilyaConnect
    if (greetingText.includes('FamilyaConnect')) {
      const parts = greetingText.split('FamilyaConnect');
      return (
        <>
          {parts[0]}
          <span style={{ color: '#468b78' }}>Familya</span>
          <span style={{ color: '#75b829ff' }}>Connect</span>
          {parts[1]}
        </>
      );
    } else if (greetingText.includes('Familya') && greetingText.includes('Connect')) {
      // Handle if Familya and Connect are separate in the text
      const familyaIndex = greetingText.indexOf('Familya');
      const connectIndex = greetingText.indexOf('Connect');

      return (
        <>
          {greetingText.substring(0, familyaIndex)}
          <span style={{ color: '#468b78' }}>Familya</span>
          {greetingText.substring(familyaIndex + 7, connectIndex)}
          <span style={{ color: '#75b829ff' }}>Connect</span>
          {greetingText.substring(connectIndex + 7)}
        </>
      );
    } else {
      // Default: Add "to FamilyaConnect" if not present
      return (
        <>
          {greetingText} to{' '}
          <span style={{ color: '#468b78' }}>Familya</span>
          <span style={{ color: '#75b829ff' }}>Connect</span>
        </>
      );
    }
  };

  return (
    <div className="relative h-48 w-full overflow-hidden rounded-xl mb-6">
      {/* Background using new architecture colors */}
      <div
        className="absolute inset-0  bg-[#468b78]"

      />

      {/* Content */}
      <div
        className="relative z-10 h-full flex items-center justify-between"
        style={{ padding: 'var(--spacing-lg)', color: 'hsl(var(--primary-foreground))' }}
      >
        {/* Left Section - Now uses props */}
        <div className="space-y-4 flex-1 min-w-0">
          <div>
            {/* Greeting with colored FamilyaConnect and Name */}
            <h1
              style={{
                fontFamily: 'Merriweather',
                fontSize: '28px',
                fontWeight: '700',
                color: 'hsl(var(--primary-foreground))',
                lineHeight: '1.2',
                marginBottom: '8px'
              }}
            >
              {renderGreeting()}{' '}
              <span style={{ display: 'inline-block', marginLeft: '12px' }}>{displayName}</span>
            </h1>
            <div className="flex items-center gap-4" style={{ color: 'hsl(var(--primary-foreground) / 0.9)', fontFamily: 'Inter', fontSize: '14px' }}>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span className="text-sm">{todayRitualSummary}</span>
              </div>
              {totalPendingRequests > 0 && (
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  <span className="text-sm">{totalPendingRequests} pending request{totalPendingRequests > 1 ? 's' : ''}</span>
                </div>
              )}
            </div>
          </div>

          {/* Festival Alert */}
          <div className="flex items-center gap-3">
            <Badge 
              style={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.2)', 
                color: 'hsl(var(--primary-foreground))', 
                border: '1px solid rgba(255, 255, 255, 0.3)', 
                fontFamily: 'Inter', 
                fontSize: '14px' 
              }} 
              className="hover:bg-white/25"
            >
              <Calendar className="h-3 w-3 mr-1" />
              {upcomingFestival} in {daysToFestival} days
            </Badge>
          </div>
        </div>

        {/* Right Section - Now uses terminology from props */}
        <div className="flex flex-col gap-3">
          {/* <Button 
            style={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.2)', 
              color: 'hsl(var(--primary-foreground))', 
              border: '1px solid rgba(255, 255, 255, 0.3)',
              fontFamily: 'Inter',
              fontSize: '14px',
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease'
            }}
            className="backdrop-blur-sm hover:scale-105"
            variant="outline"
            onMouseEnter={(e) => (e.target as HTMLElement).style.backgroundColor = 'rgba(255, 255, 255, 0.25)'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Add {terminology.ceremony} Entry
          </Button>
          
          <Button 
            style={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.2)', 
              color: 'hsl(var(--primary-foreground))', 
              border: '1px solid rgba(255, 255, 255, 0.3)',
              fontFamily: 'Inter',
              fontSize: '14px',
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease'
            }}
            className="backdrop-blur-sm hover:scale-105"
            variant="outline"
            onMouseEnter={(e) => (e.target as HTMLElement).style.backgroundColor = 'rgba(255, 255, 255, 0.25)'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
          >
            <Bell className="h-4 w-4 mr-2" />
            Send Festival Reminder
          </Button>
           */}
          {/* <Button 
            style={{ 
              backgroundColor: 'rgba(255, 255, 255, 0.2)', 
              color: 'hsl(var(--primary-foreground))', 
              border: '1px solid rgba(255, 255, 255, 0.3)',
              fontFamily: 'Inter',
              fontSize: '14px',
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease'
            }}
            className="backdrop-blur-sm hover:scale-105"
            variant="outline"
            onMouseEnter={(e) => (e.target as HTMLElement).style.backgroundColor = 'rgba(255, 255, 255, 0.25)'}
            onMouseLeave={(e) => (e.target as HTMLElement).style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
          >
            <BookOpen className="h-4 w-4 mr-2" />
            View My {terminology.familyTree}
          </Button> */}
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-4 right-4 opacity-20">
        <div className="w-16 h-16 border-2 border-white/40 rounded-full"></div>
      </div>
      <div className="absolute bottom-4 left-4 opacity-20">
        <div className="w-8 h-8 border-2 border-white/40 rounded-full"></div>
      </div>
    </div>
  );
};

export default DashboardBanner;