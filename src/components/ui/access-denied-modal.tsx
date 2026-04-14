import React from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

interface AccessDeniedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  isLoggingOut?: boolean;
  title?: string;
  description?: string;
  buttonText?: string;
}

export const AccessDeniedModal: React.FC<AccessDeniedModalProps> = ({
  isOpen,
  onClose,
  onLogout,
  isLoggingOut = false,
  title = 'User Not Found',
  description = 'You do not have the required role. Please contact your administrator or try logging in with different credentials.',
  buttonText = 'Login with Different Account',
}) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-[90vw] sm:max-w-[500px] w-full bg-white rounded-lg shadow-lg border-0 p-0">
        <div className="flex flex-col items-center py-10 px-8 sm:px-12">
          {/* Icon */}
          <div className="mb-6">
            <AlertTriangle className="h-16 w-16 text-red-500" strokeWidth={2} />
          </div>

          {/* Header */}
          <div className="w-full text-center space-y-4 mb-8">
            <AlertDialogTitle className="text-2xl font-bold text-gray-900 tracking-tight">
              {title}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-gray-500 leading-relaxed max-w-[280px] mx-auto">
              {description}
            </AlertDialogDescription>
          </div>

          {/* Footer */}
          <div className="w-full flex flex-col items-center gap-4">
            <Button
              onClick={async () => {
                await onLogout();
              }}
              className="w-full h-12 text-base font-medium bg-[#468b78] hover:bg-[#3a7463] text-white transition-colors rounded-lg shadow-sm"
              disabled={isLoggingOut}
            >
              {isLoggingOut ? 'Logging out...' : buttonText}
            </Button>
            <p className="text-xs text-gray-400 text-center">
              Need help? Contact your system administrator
            </p>
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AccessDeniedModal;
