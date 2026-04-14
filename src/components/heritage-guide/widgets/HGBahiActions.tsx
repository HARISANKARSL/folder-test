import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Scan, FileText, Download, Settings } from 'lucide-react';
import { PermissionGate } from '@/components/common/PermissionGate';
import { FEATURES } from '@/config/permissionConfig';

const HGBahiActions: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <PermissionGate featureCode={FEATURES.ADD_NEW_ENTRY} action="create">
          <Button className="w-full justify-start" variant="outline">
            <Scan className="h-4 w-4 mr-2" />
            Start OCR Scan
          </Button>
        </PermissionGate>

        <PermissionGate featureCode={FEATURES.ADD_NEW_ENTRY} action="create">
          <Button className="w-full justify-start" variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Create New Entry
          </Button>
        </PermissionGate>

        <Button className="w-full justify-start" variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Collection
        </Button>

        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium mb-2">Processing Status</h4>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>OCR Processing</span>
                <span>3/5 books</span>
              </div>
              <Progress value={60} className="h-2" />
            </div>
            
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Quality Review</span>
                <span>8/12 pages</span>
              </div>
              <Progress value={67} className="h-2" />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium mb-2">Storage</h4>
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex justify-between">
              <span>Used:</span>
              <span>1.2 GB</span>
            </div>
            <div className="flex justify-between">
              <span>Available:</span>
              <span>8.8 GB</span>
            </div>
          </div>
          <Progress value={12} className="h-2 mt-2" />
        </div>
      </CardContent>
    </Card>
  );
};

export default HGBahiActions;