import React from 'react';
import { Button } from '@/components/ui/button';
import { ServerCrash, RefreshCw, WifiOff } from 'lucide-react';

interface ServerErrorProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  isOffline?: boolean;
  compact?: boolean;
}

export const ServerError: React.FC<ServerErrorProps> = ({
  title,
  message,
  onRetry,
  isOffline = false,
  compact = false,
}) => {
  const Icon = isOffline ? WifiOff : ServerCrash;
  const defaultTitle = isOffline ? 'No Internet Connection' : 'Server Unavailable';
  const defaultMessage = isOffline
    ? 'Please check your internet connection and try again.'
    : 'The server is currently unavailable. Please try again later.';

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-xl">
        <Icon className="h-5 w-5 text-red-500 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-red-800">{title || defaultTitle}</p>
          <p className="text-xs text-red-600 truncate">{message || defaultMessage}</p>
        </div>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="flex-shrink-0 h-8 px-3 text-xs border-red-200 text-red-600 hover:bg-red-50"
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            Retry
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center bg-white rounded-xl border border-gray-100">
      <div className="p-4 bg-red-50 rounded-full mb-4">
        <Icon className="h-10 w-10 text-red-500" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        {title || defaultTitle}
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">
        {message || defaultMessage}
      </p>
      {onRetry && (
        <Button
          onClick={onRetry}
          className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-9 px-5 text-sm font-medium"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Try Again
        </Button>
      )}
    </div>
  );
};

export const ServerErrorBanner: React.FC<{
  onDismiss?: () => void;
  onRetry?: () => void;
}> = ({ onDismiss, onRetry }) => {
  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-red-600 text-white rounded-xl shadow-lg p-4 z-50 animate-in slide-in-from-bottom-4">
      <div className="flex items-start gap-3">
        <ServerCrash className="h-5 w-5 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-medium text-sm">Server Connection Issue</p>
          <p className="text-xs text-red-100 mt-1">
            We're having trouble connecting to the server. Some features may not work properly.
          </p>
          <div className="flex gap-2 mt-3">
            {onRetry && (
              <Button
                variant="secondary"
                size="sm"
                onClick={onRetry}
                className="h-7 px-3 text-xs bg-white/20 hover:bg-white/30 text-white border-0"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Retry
              </Button>
            )}
            {onDismiss && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onDismiss}
                className="h-7 px-3 text-xs text-white/80 hover:text-white hover:bg-white/10"
              >
                Dismiss
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServerError;
