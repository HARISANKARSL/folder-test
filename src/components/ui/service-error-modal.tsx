import React from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { ServerCrash, WifiOff, AlertTriangle, Home } from 'lucide-react';

type ErrorType = 'server' | 'network' | 'profile' | 'general';

interface ServiceErrorModalProps {
  isOpen: boolean;
  onClose?: () => void;
  onGoHome?: () => void;
  errorType?: ErrorType;
  title?: string;
  description?: string;
}

const getErrorConfig = (errorType: ErrorType) => {
  switch (errorType) {
    case 'server':
      return {
        icon: ServerCrash,
        iconColor: 'text-red-500',
        iconBg: 'bg-red-50',
        defaultTitle: 'Service Unavailable',
        defaultDescription: 'The server is currently unavailable. Please try again later or contact support if the problem persists.',
      };
    case 'network':
      return {
        icon: WifiOff,
        iconColor: 'text-amber-500',
        iconBg: 'bg-amber-50',
        defaultTitle: 'Connection Error',
        defaultDescription: 'Unable to connect to the server. Please check your internet connection and try again.',
      };
    case 'profile':
      return {
        icon: AlertTriangle,
        iconColor: 'text-orange-500',
        iconBg: 'bg-orange-50',
        defaultTitle: 'Profile Error',
        defaultDescription: 'Your profile could not be found. Please contact support or try registering again.',
      };
    case 'general':
    default:
      return {
        icon: AlertTriangle,
        iconColor: 'text-red-500',
        iconBg: 'bg-red-50',
        defaultTitle: 'Something Went Wrong',
        defaultDescription: 'An unexpected error occurred. Please try again or contact support if the problem persists.',
      };
  }
};

export const ServiceErrorModal: React.FC<ServiceErrorModalProps> = ({
  isOpen,
  onClose,
  onGoHome,
  errorType = 'general',
  title,
  description,
}) => {
  const config = getErrorConfig(errorType);
  const Icon = config.icon;

  const handleGoHome = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-[90vw] sm:max-w-[420px] w-full bg-white rounded-2xl shadow-xl border-0 p-0 overflow-hidden">
        <div className="flex flex-col items-center py-10 px-6 sm:px-10">
          {/* Icon */}
          <div className={`w-20 h-20 ${config.iconBg} rounded-full flex items-center justify-center mb-6`}>
            <Icon className={`h-10 w-10 ${config.iconColor}`} strokeWidth={1.5} />
          </div>

          {/* Header */}
          <div className="w-full text-center space-y-3 mb-8">
            <AlertDialogTitle className="text-2xl font-bold text-gray-900">
              {title || config.defaultTitle}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-gray-500 leading-relaxed max-w-[300px] mx-auto">
              {description || config.defaultDescription}
            </AlertDialogDescription>
          </div>

          {/* Go to Home Button */}
          <Button
            onClick={handleGoHome}
            className="w-full h-12 text-base font-medium bg-[#468b78] hover:bg-[#3a7463] text-white transition-colors rounded-lg shadow-sm"
          >
            <Home className="h-4 w-4 mr-2" />
            Go to Home
          </Button>

          {/* Help text */}
          <p className="text-xs text-gray-400 text-center mt-5">
            Need help? Contact support at support@familyaconnect.com
          </p>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ServiceErrorModal;
