import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './dialog';
import { Button } from './button';
import { Switch } from './switch';
import { Label } from './label';
import { ScrollArea } from './scroll-area';

interface CookieConsentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
}

const CookieConsentModal: React.FC<CookieConsentModalProps> = ({ isOpen, onClose }) => {
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    analytics: false,
    marketing: false
  });

  // Load saved preferences from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cookie-preferences');
      if (saved) {
        setPreferences(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Failed to load cookie preferences:', error);
    }
  }, []);

  const handleSavePreferences = () => {
    try {
      localStorage.setItem('cookie-preferences', JSON.stringify(preferences));
      onClose();
    } catch (error) {
      console.error('Failed to save cookie preferences:', error);
    }
  };

  const handleAcceptAll = () => {
    const allAccepted = {
      essential: true,
      analytics: true,
      marketing: true
    };
    setPreferences(allAccepted);
    try {
      localStorage.setItem('cookie-preferences', JSON.stringify(allAccepted));
      onClose();
    } catch (error) {
      console.error('Failed to save cookie preferences:', error);
    }
  };

  const handleRejectAll = () => {
    const essentialOnly = {
      essential: true,
      analytics: false,
      marketing: false
    };
    setPreferences(essentialOnly);
    try {
      localStorage.setItem('cookie-preferences', JSON.stringify(essentialOnly));
      onClose();
    } catch (error) {
      console.error('Failed to save cookie preferences:', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="text-xl font-semibold">Cookie Preferences</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground mt-2">
            We use cookies to enhance your experience on FamilyaConnect. You can customize your preferences below.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[50vh] px-6 py-4">
          <div className="space-y-6">
            {/* Essential Cookies */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Label htmlFor="essential" className="text-base font-semibold">
                    Essential Cookies
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    These cookies are necessary for the website to function and cannot be disabled.
                    They include authentication, security, and basic functionality.
                  </p>
                </div>
                <Switch
                  id="essential"
                  checked={preferences.essential}
                  disabled
                  className="ml-4"
                />
              </div>
            </div>

            {/* Analytics Cookies */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Label htmlFor="analytics" className="text-base font-semibold">
                    Analytics Cookies
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Help us understand how visitors interact with our website by collecting and
                    reporting information anonymously. This helps us improve our service.
                  </p>
                </div>
                <Switch
                  id="analytics"
                  checked={preferences.analytics}
                  onCheckedChange={(checked) =>
                    setPreferences({ ...preferences, analytics: checked })
                  }
                  className="ml-4"
                />
              </div>
            </div>

            {/* Marketing Cookies */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Label htmlFor="marketing" className="text-base font-semibold">
                    Marketing Cookies
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Used to track visitors across websites to display relevant advertisements
                    and promotional content that may be of interest to you.
                  </p>
                </div>
                <Switch
                  id="marketing"
                  checked={preferences.marketing}
                  onCheckedChange={(checked) =>
                    setPreferences({ ...preferences, marketing: checked })
                  }
                  className="ml-4"
                />
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="px-6 py-4 border-t bg-muted/30">
          <div className="flex gap-3">
            <Button
              onClick={handleRejectAll}
              variant="outline"
              className="flex-1"
            >
              Reject All
            </Button>
            <Button
              onClick={handleSavePreferences}
              variant="secondary"
              className="flex-1"
            >
              Save Preferences
            </Button>
            <Button
              onClick={handleAcceptAll}
              className="flex-1"
            >
              Accept All
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CookieConsentModal;
