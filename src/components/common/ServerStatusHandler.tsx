import React, { useEffect } from 'react';
import { toast } from 'sonner';
import { AlertTriangle, Wifi, WifiOff } from 'lucide-react';

interface ServerError {
  status: number;
  message: string;
  isServerDown?: boolean;
  timestamp: number;
}

class ServerStatusManager {
  private static instance: ServerStatusManager;
  private isServerDown = false;
  private lastErrorTime = 0;
  private errorToastId: string | null = null;

  static getInstance() {
    if (!ServerStatusManager.instance) {
      ServerStatusManager.instance = new ServerStatusManager();
    }
    return ServerStatusManager.instance;
  }

  reportError(error: ServerError) {
    const now = Date.now();

    // If server is down and this is a server error, don't spam notifications
    if (error.isServerDown || error.status >= 500) {
      if (!this.isServerDown || now - this.lastErrorTime > 30000) { // 30 seconds cooldown
        this.isServerDown = true;
        this.lastErrorTime = now;

        // Dismiss previous error toast
        if (this.errorToastId) {
          toast.dismiss(this.errorToastId);
        }

        this.errorToastId = toast.error(
          "Server Connection Issue",
          {
            description: error.message,
            duration: 10000,
            action: {
              label: "Retry",
              onClick: () => window.location.reload()
            },
            icon: <WifiOff className="w-4 h-4" />
          }
        ) as string;
      }
    }
  }

  reportRecovery() {
    if (this.isServerDown) {
      this.isServerDown = false;

      // Dismiss error toast
      if (this.errorToastId) {
        toast.dismiss(this.errorToastId);
        this.errorToastId = null;
      }

      toast.success(
        "Connection Restored",
        {
          description: "Server connection has been restored successfully.",
          duration: 5000,
          icon: <Wifi className="w-4 h-4" />
        }
      );
    }
  }

  getServerStatus() {
    return {
      isDown: this.isServerDown,
      lastErrorTime: this.lastErrorTime
    };
  }
}

// Export singleton instance
export const serverStatusManager = ServerStatusManager.getInstance();

// React component for handling server status
const ServerStatusHandler: React.FC = () => {
  useEffect(() => {
    // Listen for global fetch errors
    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args);

        // If we get a successful response and server was down, report recovery
        if (response.ok) {
          serverStatusManager.reportRecovery();
        }

        return response;
      } catch (error: any) {
        serverStatusManager.reportError({
          status: 503,
          message: 'Unable to connect to the server. Please check your internet connection.',
          isServerDown: true,
          timestamp: Date.now()
        });
        throw error;
      }
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return null; // This component doesn't render anything
};

export default ServerStatusHandler;