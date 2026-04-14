import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  MoreVertical,
  Folder,
  File,
  Image,
  Video,
  Music,
  FileText,
  Download,
  Edit,
  Trash2,
  Share2,
  Users,
  Copy,
  FolderInput,
  Scissors,
} from 'lucide-react';
import { VaultFile, ItemType, FileType } from '@/api/vaultService';
import { formatFileSize } from '@/services/tusUploadService';

interface FileGridItemProps {
  item: VaultFile;
  onOpen: (item: VaultFile) => void;
  onRename: (item: VaultFile) => void;
  onDelete: (item: VaultFile) => void;
  onShare: (item: VaultFile) => void;
  onDownload?: (item: VaultFile) => void;
  onMove?: (item: VaultFile, targetFolderId: string | null, copy: boolean) => void;
  onCopy?: (item: VaultFile) => void;
  onCut?: (item: VaultFile) => void;
  onMoveToFolder?: (item: VaultFile) => void;
  isCut?: boolean;
}

export const FileGridItem: React.FC<FileGridItemProps> = ({
  item,
  onOpen,
  onRename,
  onDelete,
  onShare,
  onDownload,
  onMove,
  onCopy,
  onCut,
  onMoveToFolder,
  isCut = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isDropTarget, setIsDropTarget] = useState(false);
  const [imageError, setImageError] = useState(false);

  const getIcon = () => {
    if (item.itemType === ItemType.FOLDER) {
      return <Folder className="h-12 w-12 text-blue-500" />;
    }

    switch (item.fileType) {
      case FileType.IMAGE:
        return <Image className="h-12 w-12 text-green-500" />;
      case FileType.VIDEO:
        return <Video className="h-12 w-12 text-purple-500" />;
      case FileType.AUDIO:
        return <Music className="h-12 w-12 text-pink-500" />;
      case FileType.DOCUMENT:
        return <FileText className="h-12 w-12 text-orange-500" />;
      default:
        return <File className="h-12 w-12 text-gray-500" />;
    }
  };

  const getThumbnail = () => {
    // FOLDERS: Check if cover image is available
    if (item.itemType === ItemType.FOLDER) {
      // If folder has a cover image and it hasn't errored, display it
      if (item.coverImageUrl && !imageError) {
        return (
          <div className="w-full h-32 relative overflow-hidden bg-muted">
            <img
              src={item.coverImageUrl}
              alt={`${item.name} cover`}
              className="w-full h-full object-contain"
              onError={() => setImageError(true)}
            />
            {/* Folder icon overlay to indicate this is a collection */}
            <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-sm rounded-full p-1.5">
              <Folder className="h-4 w-4 text-white" />
            </div>
          </div>
        );
      }

      // Fallback: No cover image or image failed to load
      return (
        <div className="w-full h-32 flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
          {getIcon()}
        </div>
      );
    }

    // FILES: Display image thumbnails
    if (item.fileType === FileType.IMAGE && item.s3Url) {
      return (
        <div className="w-full h-32 relative overflow-hidden bg-muted">
          <img
            src={item.s3Url}
            alt={item.name}
            className="w-full h-full object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const parent = e.currentTarget.parentElement;
              if (parent) {
                parent.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">${getIcon()}</div>`;
              }
            }}
          />
        </div>
      );
    }

    // FALLBACK: Generic icon with gradient
    return (
      <div className="w-full h-32 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        {getIcon()}
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isShared = item.sharedWith && item.sharedWith.length > 0;

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent) => {
    setIsDragging(true);
    e.dataTransfer.effectAllowed = 'copyMove';
    e.dataTransfer.setData('application/json', JSON.stringify(item));
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    // Only allow dropping into folders
    if (item.itemType !== ItemType.FOLDER) return;

    e.preventDefault();
    e.stopPropagation();

    // Determine if it's a copy or move operation
    const isCopy = e.ctrlKey || e.metaKey;
    e.dataTransfer.dropEffect = isCopy ? 'copy' : 'move';

    setIsDropTarget(true);
  };

  const handleDragLeave = () => {
    setIsDropTarget(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDropTarget(false);

    // Only allow dropping into folders
    if (item.itemType !== ItemType.FOLDER || !onMove) return;

    try {
      const draggedItem = JSON.parse(e.dataTransfer.getData('application/json')) as VaultFile;

      // Don't drop item into itself
      if (draggedItem.id === item.id) return;

      // Don't drop a folder into its own child
      // Check if target folder's path contains the dragged folder's ID
      if (draggedItem.itemType === ItemType.FOLDER && item.path.includes(`/${draggedItem.id}/`)) {
        return;
      }

      const isCopy = e.ctrlKey || e.metaKey;
      onMove(draggedItem, item.id, isCopy);
    } catch (error) {
      console.error('Error handling drop:', error);
    }
  };

  return (
    <Card
      draggable={!!onMove}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`group cursor-pointer transition-all hover:shadow-md ${
        isDragging || isCut ? 'opacity-50' : ''
      } ${
        isDropTarget ? 'ring-2 ring-teal-500 ring-offset-2 bg-teal-50' : ''
      } ${
        isCut ? 'border-2 border-dashed border-orange-400' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onOpen(item)}
    >
      <div className="relative">
        {getThumbnail()}

        {/* Shared indicator */}
        {isShared && (
          <div className="absolute top-2 left-2">
            <div className="bg-black/60 backdrop-blur-sm rounded-full p-1.5">
              <Users className="h-3 w-3 text-white" />
            </div>
          </div>
        )}

        {/* Actions menu */}
        <div className="absolute top-2 right-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0 bg-white/90 hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onOpen(item); }}>
                <File className="h-4 w-4 mr-2" />
                Open
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onShare(item); }}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </DropdownMenuItem>
              {item.itemType === ItemType.FILE && onDownload && (
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDownload(item); }}>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {/* {onCopy && (
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCopy(item); }}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy
                </DropdownMenuItem>
              )}
              {onCut && (
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onCut(item); }}>
                  <Scissors className="h-4 w-4 mr-2" />
                  Cut
                </DropdownMenuItem>
              )}
              {onMoveToFolder && (
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onMoveToFolder(item); }}>
                  <FolderInput className="h-4 w-4 mr-2" />
                  Move to Folder
                </DropdownMenuItem>
              )} */}
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onRename(item); }}>
                <Edit className="h-4 w-4 mr-2" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={(e) => { e.stopPropagation(); onDelete(item); }}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="p-3 space-y-1">
        <p className="text-sm font-medium truncate">{item.name}</p>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{formatDate(item.createdAt)}</span>
          {item.itemType === ItemType.FILE && (
            <span>{formatFileSize(item.sizeBytes)}</span>
          )}
        </div>
      </div>
    </Card>
  );
};

export default FileGridItem;
