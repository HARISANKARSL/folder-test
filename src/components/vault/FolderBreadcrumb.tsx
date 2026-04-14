import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface BreadcrumbItem {
  id: string | null;
  name: string;
}

interface FolderBreadcrumbProps {
  path: BreadcrumbItem[];
  onNavigate: (folderId: string | null) => void;
}

export const FolderBreadcrumb: React.FC<FolderBreadcrumbProps> = ({ path, onNavigate }) => {
  return (
    <div className="flex items-center gap-1 text-sm">
      <Button
        variant="ghost"
        size="sm"
        className="h-8 px-2"
        onClick={() => onNavigate(null)}
      >
        <Home className="h-4 w-4" />
      </Button>

      {path.map((item, index) => (
        <React.Fragment key={item.id || 'root'}>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => onNavigate(item.id)}
            disabled={index === path.length - 1}
          >
            {item.name}
          </Button>
        </React.Fragment>
      ))}
    </div>
  );
};

export default FolderBreadcrumb;
