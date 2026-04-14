import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader } from '@/components/ui/Loader';
import logo from '@/assets/logo.svg';
import LegalModal from '@/components/ui/LegalModal';
import wall1 from '@/assets/wallpaper1.png';
import wall2 from '@/assets/wallpaper2.png';
import wall3 from '@/assets/wallpaper3.png';
import wall4 from '@/assets/wallpaper4.png';


/**
 * KeycloakLogin Component
 * FamilyaConnect login page that redirects to Keycloak for authentication
 */
const KeycloakLogin = () => {
  const { login, signup, isLoading, isAuthenticated, isInitialized } = useAuth();
  const [currentQuote, setCurrentQuote] = useState(0);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalType, setLegalModalType] = useState<'terms' | 'privacy'>('terms');
  const [fadeIn, setFadeIn] = useState(true);

  const heritageQuotes = [
    "One Nation. Many Legacies.",
    "Every Family Holds a Story.",
    "Let us discover yours.",
    "From Kashmir to Kanyakumari, every lineage matters."
  ];

  const backgroundImageMap: Record<string, string> = {
    "One Nation. Many Legacies.": `${wall1}`,
    "Every Family Holds a Story.": `${wall2}`,
    "Let us discover yours.": `${wall3}`,
    "From Kashmir to Kanyakumari, every lineage matters.": `${wall4}`
  };

  useEffect(() => {
    const interval = setInterval(() => {
      // Trigger fade out
      setFadeIn(false);

      // Change quote after fade out completes
      setTimeout(() => {
        setCurrentQuote((prev) => (prev + 1) % heritageQuotes.length);
        // Trigger fade in
        setFadeIn(true);
      }, 500); // Half of the transition duration
    }, 4000);
    return () => clearInterval(interval);
  }, [heritageQuotes.length]);

  const handleLogin = () => {
    login();
  };

  const handleSignup = () => {
    signup();
  };

  const openLegalModal = (type: 'terms' | 'privacy') => {
    setLegalModalType(type);
    setLegalModalOpen(true);
  };

  // If still initializing, show loading
  if (!isInitialized || isLoading) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#ffffff' }}>
      {/* Left Side - Heritage Slider */}
      <div
        className="hidden lg:flex lg:w-1/2 relative bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${backgroundImageMap[heritageQuotes[currentQuote]]})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transition: 'opacity 1000ms ease-in-out',
          opacity: fadeIn ? 1 : 0.7,
        }}
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-8">
          <div className="max-w-lg text-center space-y-4">
            <h1
              className="text-5xl font-bold tracking-tight"
              style={{
                transition: 'opacity 500ms ease-in-out, transform 500ms ease-in-out',
                opacity: fadeIn ? 1 : 0,
                transform: fadeIn ? 'translateY(0)' : 'translateY(10px)',
              }}
            >
              {heritageQuotes[currentQuote]}
            </h1>
            <p
              className="text-xl font-light"
              style={{
                transition: 'opacity 500ms ease-in-out 100ms',
                opacity: fadeIn ? 1 : 0,
              }}
            >
              Connect with your roots, preserve your heritage
            </p>
          </div>

          {/* Quote indicators */}
          <div className="absolute bottom-8 flex space-x-2">
            {heritageQuotes.map((_, index) => (
              <div
                key={index}
                className={`h-2 w-2 rounded-full transition-all ${
                  index === currentQuote ? 'bg-white w-8' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8" style={{ backgroundColor: '#ffffff' }}>
        <Card className="w-full max-w-md shadow-lg border" style={{ borderColor: '#5d5d5d1a' }}>
          <CardHeader className="space-y-3 text-center">
            {/* Logo */}
            <div className="mx-auto w-56 h-20 flex items-center justify-center">
              <img src={logo} alt="FamilyaConnect Logo" className="w-full h-full object-contain" />
            </div>
            <CardTitle className="text-3xl justify-center font-bold tracking-tight" style={{ color: '#231f20' }}>
              Welcome
            </CardTitle>
            <CardDescription className="text-base" style={{ color: '#5d5d5d' }}>
              Your heritage portal - Sign in to explore your roots
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Button
                onClick={handleLogin}
                className="w-full h-12 text-base font-medium transition-all duration-200"
                style={{
                  backgroundColor: '#468b78',
                  color: '#ffffff',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#3a7463';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#468b78';
                }}
                size="lg"
              >
                Sign In
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" style={{ borderColor: '#5d5d5d40' }} />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="px-2" style={{ backgroundColor: '#ffffff', color: '#5d5d5d' }}>
                    Or
                  </span>
                </div>
              </div>

              <Button
                onClick={handleSignup}
                variant="outline"
                className="w-full h-12 text-base font-medium transition-all duration-200"
                style={{
                  borderColor: '#468b78',
                  color: '#468b78',
                  backgroundColor: '#ffffff'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#468b7810';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#ffffff';
                }}
                size="lg"
              >
                Create New Account
              </Button>
            </div>

            <div className="pt-4 text-center text-sm" style={{ color: '#5d5d5d' }}>
              <p>
                By signing in, you agree to our{' '}
                <button
                  onClick={() => openLegalModal('terms')}
                  className="underline transition-colors"
                  style={{ color: '#468b78' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#3a7463';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#468b78';
                  }}
                >
                  Terms of Service
                </button>{' '}
                and{' '}
                <button
                  onClick={() => openLegalModal('privacy')}
                  className="underline transition-colors"
                  style={{ color: '#468b78' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#3a7463';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#468b78';
                  }}
                >
                  Privacy Policy
                </button>
              </p>
            </div>

            {/* Info box */}
            <div className="mt-6 p-4 rounded-lg text-sm space-y-2" style={{ backgroundColor: '#fdeb9e40' }}>
              <p className="font-semibold" style={{ color: '#231f20' }}>About FamilyaConnect</p>
              <p style={{ color: '#5d5d5d' }}>
                FamilyaConnect brings together India's heritage guides and families to preserve
                ancestral stories, rituals, and traditions for generations to come.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Legal Modal */}
      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        type={legalModalType}
      />
    </div>
  );
};

export default KeycloakLogin;
