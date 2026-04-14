import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

interface AccessDeniedProps {
  variant?: 'page' | 'modal' | 'inline';
  featureName?: string;
  message?: string;
  onClose?: () => void;
}

export const AccessDenied: React.FC<AccessDeniedProps> = ({
  variant = 'page',
  featureName,
  message,
  onClose
}) => {
  const { logout } = useAuth();

  const defaultMessage = featureName
    ? `You don't have permission to access ${featureName}.`
    : `You don't have permission to access this feature.`;

  const content = (
    <div className="flex flex-col items-center justify-center text-center space-y-6 p-6">
      <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center">
        <ShieldAlert className="w-12 h-12 text-red-500" />
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">
          Access Denied
        </h2>
        <p className="text-muted-foreground">
          {message || defaultMessage}
        </p>
        <p className="text-sm text-muted-foreground">
          Please contact your administrator if you want access to this feature.
        </p>
      </div>

      <div className="flex items-center justify-center">
        {(variant === 'page' || variant === 'inline') && (
          <Button
            variant="outline"
            onClick={logout}
            className="gap-2 border-red-200 text-red-600 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        )}

        {variant === 'modal' && onClose && (
          <Button onClick={onClose} variant="default">
            Close
          </Button>
        )}
      </div>
    </div>
  );

  if (variant === 'modal') {
    return (
      <Card className="max-w-md mx-auto border-red-100">
        <CardContent className="pt-6">
          {content}
        </CardContent>
      </Card>
    );
  }

  if (variant === 'inline') {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-205px)] py-12">
        <div className="max-w-2xl w-full">
          {content}
        </div>
      </div>
    );
  }

  // Page variant - includes Header and Footer for consistent navigation
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
        <div className="max-w-2xl w-full">
          {content}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AccessDenied;
