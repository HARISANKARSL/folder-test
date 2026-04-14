import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { HardDrive } from 'lucide-react';

interface StorageInfoProps {
  totalBytes: number;
  usedBytes: number;
}

export const StorageInfo: React.FC<StorageInfoProps> = ({ totalBytes, usedBytes }) => {
  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 GB';
    const gb = bytes / (1024 * 1024 * 1024);
    return `${gb.toFixed(2)} GB`;
  };

  const usagePercent = (usedBytes / totalBytes) * 100;
  const availableBytes = totalBytes - usedBytes;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <HardDrive className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Storage</span>
              <span className="text-muted-foreground">
                {formatSize(usedBytes)} of {formatSize(totalBytes)} used
              </span>
            </div>
            <Progress value={usagePercent} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {formatSize(availableBytes)} available
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StorageInfo;
