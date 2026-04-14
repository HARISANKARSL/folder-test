import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChevronRight, ChevronDown, Folder, Home } from 'lucide-react';
import vaultService, { VaultFile, ItemType } from '@/api/vaultService';
import { toast } from '@/hooks/use-toast';

interface FolderPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (folderId: string | null) => void;
  title?: string;
  confirmLabel?: string;
  currentItemId?: string;
  currentPath?: string;
}

export const FolderPickerModal: React.FC<FolderPickerModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  title = 'Select Folder',
  confirmLabel = 'Select',
  currentItemId,
  currentPath = '',
}) => {
  const [folders, setFolders] = useState<VaultFile[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchAllFolders();
    }
  }, [isOpen]);

  const fetchAllFolders = async () => {
    setLoading(true);
    try {
      const items = await vaultService.listAllItems();
      // Filter to only folders that are not trashed
      const folderItems = items.filter(
        (item) => item.itemType === ItemType.FOLDER && !item.trashed
      );
      setFolders(folderItems);
    } catch (error) {
      console.error('Error fetching folders:', error);
      toast({
        title: 'Error',
        description: 'Failed to load folders',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Build folder tree structure
  const buildFolderTree = () => {
    const folderMap = new Map<string | null, VaultFile[]>();

    folders.forEach((folder) => {
      const parentId = folder.parentId || null;
      if (!folderMap.has(parentId)) {
        folderMap.set(parentId, []);
      }
      folderMap.get(parentId)!.push(folder);
    });

    return folderMap;
  };

  const toggleExpand = (folderId: string) => {
    setExpandedFolders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
      }
      return newSet;
    });
  };

  // Check if a folder is disabled (can't move folder into itself or its children)
  const isFolderDisabled = (folderId: string): boolean => {
    if (!currentItemId) return false;
    if (folderId === currentItemId) return true;

    // Check if this folder is a descendant of the current item
    if (currentPath) {
      const folder = folders.find((f) => f.id === folderId);
      if (folder && folder.path && folder.path.startsWith(currentPath)) {
        return true;
      }
    }

    return false;
  };

  const renderFolder = (folder: VaultFile, level: number = 0): React.ReactNode => {
    const folderTree = buildFolderTree();
    const children = folderTree.get(folder.id) || [];
    const isExpanded = expandedFolders.has(folder.id);
    const isDisabled = isFolderDisabled(folder.id);
    const isSelected = selectedFolderId === folder.id;

    return (
      <div key={folder.id}>
        <div
          className={`
            flex items-center gap-2 p-2 rounded cursor-pointer
            ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-accent'}
            ${isSelected ? 'bg-teal-500/20 border border-teal-500' : ''}
          `}
          style={{ paddingLeft: `${level * 20 + 8}px` }}
          onClick={() => {
            if (!isDisabled) {
              if (children.length > 0) {
                toggleExpand(folder.id);
              }
              setSelectedFolderId(folder.id);
            }
          }}
        >
          {children.length > 0 ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!isDisabled) {
                  toggleExpand(folder.id);
                }
              }}
              className="p-0 h-4 w-4"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          ) : (
            <div className="w-4" />
          )}
          <Folder className="h-4 w-4 text-blue-500" />
          <span className={`text-sm ${isDisabled ? 'line-through' : ''}`}>
            {folder.name}
          </span>
        </div>
        {isExpanded && children.length > 0 && (
          <div>
            {children.map((child) => renderFolder(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const handleConfirm = () => {
    onSelect(selectedFolderId);
    onClose();
  };

  const folderTree = buildFolderTree();
  const rootFolders = folderTree.get(null) || [];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Select a destination folder or choose root folder.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading folders...
            </div>
          ) : (
            <ScrollArea className="h-[400px] pr-4">
              {/* Root folder option */}
              <div
                className={`
                  flex items-center gap-2 p-2 rounded cursor-pointer mb-2
                  hover:bg-accent
                  ${selectedFolderId === null ? 'bg-teal-500/20 border border-teal-500' : ''}
                `}
                onClick={() => setSelectedFolderId(null)}
              >
                <Home className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">Root Folder (My Files)</span>
              </div>

              {/* Folder tree */}
              {rootFolders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No folders available
                </div>
              ) : (
                rootFolders.map((folder) => renderFolder(folder, 0))
              )}
            </ScrollArea>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={loading}>
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
