import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Settings,
  Save,
  X,
  RotateCcw,
} from 'lucide-react';

interface CustomizationHeaderProps {
  isEditMode: boolean;
  onEnterEditMode: () => void;
  onSave: () => void;
  onCancel: () => void;
  onReset: () => void;
}

export const CustomizationHeader: React.FC<CustomizationHeaderProps> = ({
  isEditMode,
  onEnterEditMode,
  onSave,
  onCancel,
  onReset
}) => {
  if (!isEditMode) {
    return (
      <Button
        onClick={onEnterEditMode}
        variant="outline"
        className="gap-2 rounded-full"
      >
        <Settings className="h-6 w-6" />
        <span className="hidden md:inline">Customize Dashboard</span>
      </Button>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-4 md:p-6 mb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 md:gap-3 flex-wrap">
          <h2 className="text-lg md:text-xl font-semibold text-gray-900">Customize Dashboard</h2>
          <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-xs md:text-sm">
            Edit Mode
          </Badge>
        </div>

        <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
          <Button
            variant="outline"
            size="default"
            onClick={onReset}
            className="gap-1 md:gap-2 rounded-lg border-gray-300 bg-white hover:bg-gray-50 px-2 md:px-4 flex-1 sm:flex-none"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="hidden sm:inline">Reset</span>
          </Button>
          <Button
            variant="outline"
            size="default"
            onClick={onCancel}
            className="gap-1 md:gap-2 rounded-lg border-gray-300 bg-white hover:bg-gray-50 px-2 md:px-4 flex-1 sm:flex-none"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Cancel</span>
          </Button>
          <Button
            size="default"
            onClick={onSave}
            className="gap-1 md:gap-2 bg-accent hover:bg-accent/90 text-white rounded-lg shadow-md px-3 md:px-6 flex-1 sm:flex-none"
          >
            <Save className="h-4 w-4" />
            <span className="hidden sm:inline">Save Changes</span>
            <span className="sm:hidden">Save</span>
          </Button>
        </div>
      </div>

      {/* Instructions */}
      <p className="text-xs md:text-sm text-gray-600 lg:text-left text-center">
        Drag widgets to reorder • Click the eye icon to hide/show
      </p>
    </div>
  );
};
