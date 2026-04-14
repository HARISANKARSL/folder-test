import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Edit,
  Share2,
  Download,
  Calendar,
  User,
  Users,
  Tag,
  Heart,
  Image,
  Video,
  Music,
  FileText,
  Receipt,
  Award,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Trash2,
  FolderOpen,
  X,
  Settings2,
  UserCircle,
  Clock,
  Infinity,
} from 'lucide-react';
import vaultService, { TaggedUser } from '@/api/vaultService';
import { useFileDownload } from '@/hooks/useFileDownload';

interface Memory {
  id: string;
  title: string;
  thumbnail: string;
  type: string;
  relation: string;
  year: string;
  event: string;
  tags: string[];
  taggedUsers?: TaggedUser[];
  taggedUserIds?: string[]; // Array of user IDs who are tagged (new API format)
  story?: string;
  s3Url?: string;
  sizeBytes?: number;
  mimeType?: string;
  createdAt?: string;
  fileCount?: number;
  files?: any[]; // Array of files in the collection
  // Sharing info
  sharedByUserId?: string;
  sharedByUserName?: string;
  expiresAt?: string | null;
  unlimited?: boolean;
  expired?: boolean;
  // Tag info
  taggedByUserId?: string;
  taggedByUserName?: string;
}

// Helper function to truncate user IDs for display
const truncateId = (id: string) => id.length > 8 ? `${id.slice(0, 8)}...` : id;

interface ViewMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  memory?: Memory | null;
  onEdit?: () => void;
  onShare?: () => void;
  onDelete?: () => void;
  onManageShares?: () => void;
  hideActions?: boolean; // Hide Edit and Delete buttons (for Timeline view)
  isOwner?: boolean; // True if current user owns this memory
  shareContext?: 'shared-with-me' | 'shared-by-me' | 'tagged-with-me' | 'tagged-by-me' | null;
}

export const ViewMemoryModal: React.FC<ViewMemoryModalProps> = ({
  isOpen,
  onClose,
  memory,
  onEdit,
  onShare,
  onDelete,
  onManageShares,
  hideActions = false,
  isOwner = true,
  shareContext = null,
}) => {
  const { downloadFile, isDownloading } = useFileDownload();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExpandedView, setIsExpandedView] = useState(false); // Custom fullscreen for iOS
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isStoryExpanded, setIsStoryExpanded] = useState(false);
  const [resolvedTaggedUsers, setResolvedTaggedUsers] = useState<TaggedUser[]>([]);
  const mediaContainerRef = React.useRef<HTMLDivElement>(null);

  // Don't fetch user details - just show IDs
  useEffect(() => {
    if (isOpen && memory) {
      // Use taggedUserIds directly without mapping to names
      setResolvedTaggedUsers([]);
    }
  }, [isOpen, memory?.id]);

  // Detect iOS device
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // Reset file index and story expansion when memory changes
  React.useEffect(() => {
    setCurrentFileIndex(0);
    setIsStoryExpanded(false);
    setIsExpandedView(false);
  }, [memory?.id]);

  // Listen for fullscreen change events (including webkit prefix for Safari)
  React.useEffect(() => {
    const handleFullscreenChange = () => {
      const fullscreenElement = document.fullscreenElement ||
        (document as any).webkitFullscreenElement;
      setIsFullscreen(!!fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Close expanded view on escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isExpandedView) {
        setIsExpandedView(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isExpandedView]);

  // Toggle fullscreen for the media element
  const toggleFullscreen = async () => {
    // For iOS, use custom expanded view since native fullscreen is not supported
    if (isIOS) {
      setIsExpandedView(!isExpandedView);
      return;
    }

    if (!mediaContainerRef.current) return;

    try {
      const fullscreenElement = document.fullscreenElement ||
        (document as any).webkitFullscreenElement;

      if (!fullscreenElement) {
        // Try standard API first, then webkit prefix
        if (mediaContainerRef.current.requestFullscreen) {
          await mediaContainerRef.current.requestFullscreen();
        } else if ((mediaContainerRef.current as any).webkitRequestFullscreen) {
          await (mediaContainerRef.current as any).webkitRequestFullscreen();
        } else {
          // Fallback to custom expanded view
          setIsExpandedView(true);
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        }
      }
    } catch (error) {
      console.error('Error toggling fullscreen:', error);
      // Fallback to custom expanded view on error
      setIsExpandedView(!isExpandedView);
    }
  };

  if (!memory) return null;

  // Get the files array from memory (collection)
  const files = Array.isArray(memory.files) ? memory.files : [];
  const hasMultipleFiles = files.length > 1;

  // Ensure currentFileIndex is within bounds
  const safeIndex = Math.min(currentFileIndex, files.length - 1);
  const currentFile = files.length > 0 ? files[safeIndex] : null;

  // Navigation handlers
  const handlePrevFile = () => {
    if (files.length === 0) return;
    setCurrentFileIndex((prev) => (prev > 0 ? prev - 1 : files.length - 1));
  };

  const handleNextFile = () => {
    if (files.length === 0) return;
    setCurrentFileIndex((prev) => (prev < files.length - 1 ? prev + 1 : 0));
  };

  const getTypeIcon = (type: string) => {
    const lowerType = type.toLowerCase();
    if (lowerType === 'photo' || lowerType === 'image') {
      return <Image className="h-5 w-5" />;
    }
    if (lowerType === 'video') {
      return <Video className="h-5 w-5" />;
    }
    if (lowerType === 'audio') {
      return <Music className="h-5 w-5" />;
    }
    if (lowerType === 'document') {
      return <FileText className="h-5 w-5" />;
    }
    if (lowerType === 'receipt') {
      return <Receipt className="h-5 w-5" />;
    }
    if (lowerType === 'award') {
      return <Award className="h-5 w-5" />;
    }
    return <FileText className="h-5 w-5" />;
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return 'Unknown size';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'Unknown date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getEventIcon = (event: string) => {
    if (event.toLowerCase().includes('ritual') || event.toLowerCase().includes('shraddh')) {
      return '🪔';
    }
    if (event.toLowerCase().includes('wedding')) {
      return '💒';
    }
    if (event.toLowerCase().includes('birth')) {
      return '👶';
    }
    if (event.toLowerCase().includes('graduation')) {
      return '🎓';
    }
    return '📅';
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/memory/${memory.id}`);
    // Add toast notification
  };

  const handleDeleteClick = () => {
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = () => {
    setIsDeleteConfirmOpen(false);
    onClose();
    if (onDelete) {
      onDelete();
    }
  };

  const handleDownload = async () => {
    const fileToDownload = currentFile || memory;
    const fileUrl = currentFile?.s3Url || memory.s3Url;
    const fileName = currentFile?.name || memory.title;

    if (fileUrl) {
      try {
        await downloadFile(fileUrl, fileName);
      } catch (error) {
        console.error('Download failed:', error);
      }
    }
  };

  // Download all files in the collection
  const handleDownloadAll = async () => {
    if (!hasMultipleFiles) return;

    for (const file of files) {
      if (file.s3Url) {
        try {
          await downloadFile(file.s3Url, file.name);
          // Add a small delay between downloads
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
          console.error(`Failed to download ${file.name}:`, error);
        }
      }
    }
  };

  // Get display URL for current file
  const getDisplayUrl = () => {
    const url = (currentFile && currentFile.s3Url) ? currentFile.s3Url : memory.s3Url;

    // Just return the URL as-is, no aggressive validation
    return url || null;
  };

  // Get file type for current file
  const getCurrentFileType = () => {
    if (currentFile && currentFile.fileType) {
      return currentFile.fileType.toLowerCase();
    }
    return memory.type.toLowerCase();
  };

  const displayUrl = getDisplayUrl();
  const currentFileType = getCurrentFileType();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent variant="glass" className="max-w-4xl max-h-[90vh] overflow-y-auto overflow-x-hidden border-white/20 shadow-2xl rounded-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
              <div className="flex-shrink-0 p-2 rounded-xl bg-gradient-to-br from-orange-400/20 to-amber-400/20 backdrop-blur-sm border border-orange-200/50">
                {getTypeIcon(memory.type)}
              </div>
              <div className="flex-1 min-w-0 overflow-hidden">
                <DialogTitle className="text-xl break-words bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>{memory.title}</DialogTitle>
                {hasMultipleFiles && (
                  <p className="text-sm text-muted-foreground mt-1">
                    <FolderOpen className="h-3 w-3 inline mr-1" />
                    {files.length} files • Viewing {safeIndex + 1} of {files.length}
                  </p>
                )}
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Media Preview */}
          <div ref={mediaContainerRef} className={`relative rounded-lg overflow-hidden bg-neutral-800 ${isFullscreen ? 'flex items-center justify-center' : 'aspect-video'}`}>
            {/* Navigation buttons for multiple files */}
            {hasMultipleFiles && (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white"
                  onClick={handlePrevFile}
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 text-white"
                  onClick={handleNextFile}
                >
                  <ChevronRight className="h-6 w-6" />
                </Button>
              </>
            )}

            {/* Fullscreen button */}
            {(currentFile?.s3Url || memory.s3Url) && (
              <Button
                size="sm"
                variant="ghost"
                className="absolute top-2 right-2 z-10 bg-black/50 hover:bg-black/70 text-white"
                onClick={toggleFullscreen}
              >
                {(isFullscreen || isExpandedView) ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>
            )}

            {(currentFileType === 'photo' || currentFileType === 'image') && displayUrl ? (
              <img
                src={displayUrl}
                alt={currentFile?.name || memory.title}
                className={isFullscreen ? '' : 'w-full h-full object-contain'}
                style={isFullscreen ? { maxWidth: '100vw', maxHeight: '100vh' } : {}}
              />
            ) : currentFileType === 'video' && displayUrl ? (
              <video
                src={displayUrl}
                controls
                className="w-full h-full"
              >
                Your browser does not support the video tag.
              </video>
            ) : currentFileType === 'audio' && displayUrl ? (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/20">
                <div className="text-center space-y-4 w-full px-8">
                  {getTypeIcon(currentFileType)}
                  <div>
                    <p className="text-lg font-medium">{currentFileType.toUpperCase()}</p>
                    <p className="text-sm text-muted-foreground mb-4">{currentFile?.name || 'Audio File'}</p>
                  </div>
                  <audio controls className="w-full">
                    <source src={displayUrl} type={currentFile?.mimeType || memory.mimeType || 'audio/mpeg'} />
                    Your browser does not support the audio element.
                  </audio>
                </div>
              </div>
            ) : displayUrl && (currentFile?.mimeType || memory.mimeType) === 'application/pdf' ? (
              <iframe
                src={displayUrl}
                title={currentFile?.name || memory.title}
                className="w-full h-full"
                style={{ minHeight: '400px' }}
              />
            ) : displayUrl ? (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/20">
                <div className="text-center space-y-4">
                  {getTypeIcon(memory.type)}
                  <div>
                    <p className="text-lg font-medium">{memory.type.toUpperCase()}</p>
                    <p className="text-sm text-muted-foreground">
                      {memory.mimeType || 'Document file'}
                    </p>
                    <div className="flex gap-2 justify-center mt-4">
                      <Button
                        variant="outline"
                        onClick={handleDownload}
                        disabled={isDownloading}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        {isDownloading ? 'Downloading...' : 'Download File'}
                      </Button>
                      {memory.s3Url && (
                        <Button
                          variant="outline"
                          onClick={() => window.open(memory.s3Url, '_blank')}
                        >
                          Open in New Tab
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/20">
                <div className="text-center space-y-4">
                  {getTypeIcon(memory.type)}
                  <div>
                    <p className="text-lg font-medium">{memory.type.toUpperCase()}</p>
                    <p className="text-sm text-muted-foreground">
                      File not available
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Type badge */}
            <div className="absolute top-4 left-4">
              <Badge className="bg-black/50 text-white border-0">
                {getTypeIcon(memory.type)}
                <span className="ml-2 capitalize">{memory.type}</span>
              </Badge>
            </div>
          </div>

          {/* Shared/Tagged Context Info */}
          {shareContext && !isOwner && (
            <div className="bg-muted/50 rounded-lg p-3 flex items-center gap-3 flex-wrap">
              {shareContext === 'shared-with-me' && memory.sharedByUserName && (
                <div className="flex items-center gap-2 text-sm">
                  <UserCircle className="h-4 w-4 text-muted-foreground" />
                  <span>Shared by <strong>{memory.sharedByUserName}</strong></span>
                </div>
              )}
              {shareContext === 'tagged-with-me' && memory.taggedByUserName && (
                <div className="flex items-center gap-2 text-sm">
                  <UserCircle className="h-4 w-4 text-muted-foreground" />
                  <span>Tagged by <strong>{memory.taggedByUserName}</strong></span>
                </div>
              )}
              {shareContext === 'shared-with-me' && memory.expiresAt && !memory.unlimited && (
                <Badge variant="outline" className="text-xs">
                  <Clock className="h-3 w-3 mr-1" />
                  Expires: {new Date(memory.expiresAt).toLocaleDateString()}
                </Badge>
              )}
              {shareContext === 'shared-with-me' && memory.unlimited && (
                <Badge variant="outline" className="text-xs text-blue-600">
                  <Infinity className="h-3 w-3 mr-1" />
                  Unlimited access
                </Badge>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 flex-wrap">
            {/* Owner actions: Edit, Share, Manage Shares, Delete */}
            {!hideActions && isOwner && (
              <Button variant="outline" className="flex-1" onClick={onEdit}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
            {!hideActions && isOwner && (
              <Button variant="outline" onClick={onShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            )}
            {!hideActions && isOwner && shareContext === 'shared-by-me' && onManageShares && (
              <Button variant="outline" onClick={onManageShares}>
                <Settings2 className="h-4 w-4 mr-2" />
                Manage Shares
              </Button>
            )}
            {/* Download is available to everyone */}
            <Button variant="outline" onClick={handleDownload} disabled={isDownloading}>
              <Download className="h-4 w-4 mr-2" />
              {isDownloading ? 'Downloading...' : (hasMultipleFiles ? 'Download' : 'Download')}
            </Button>
            {!hideActions && isOwner && (
              <Button variant="destructive" onClick={handleDeleteClick}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            )}
          </div>

          <Separator />

          {/* Event Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 min-w-0 overflow-hidden">
              {memory.event && memory.event.trim() && (
                <span className="text-2xl flex-shrink-0">{getEventIcon(memory.event)}</span>
              )}
              <div className="flex-1 min-w-0 overflow-hidden">
                {/* <h3 className="font-semibold text-lg break-words" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>{memory?.title}</h3> */}
                {memory.event && memory.event.trim() && (
                  <p className="text-muted-foreground break-words" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>{memory.event}</p>
                )}
              </div>
            </div>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              {memory.relation && (
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Family Member:</span>
                  <span>{memory.relation}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Year:</span>
                <span>{memory.year}</span>
              </div>

              {memory.createdAt && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Uploaded:</span>
                  <span>{formatDate(memory.createdAt)}</span>
                </div>
              )}

            </div>

            <div className="space-y-3">
              {memory.tags && memory.tags.length > 0 && (
                <>
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Tags:</span>
                  </div>
                  <div className="flex flex-wrap gap-2 overflow-hidden">
                    {memory.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="max-w-[150px] truncate">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </>
              )}

              {/* Tagged Users - Display user IDs directly */}
              {memory.taggedUserIds && memory.taggedUserIds.length > 0 && (
                <>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Tagged People:</span>
                  </div>
                  <div className="flex flex-wrap gap-2 overflow-hidden">
                    {memory.taggedUserIds.map((userId) => (
                      <Badge key={userId} variant="secondary" className="flex items-center gap-1.5 bg-primary/10 text-primary border-primary/20 max-w-[180px]">
                        <span className="truncate">{userId}</span>
                      </Badge>
                    ))}
                  </div>
                </>
              )}

              {memory.mimeType && (
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">File Type:</span>
                  <span className="text-xs">{memory.mimeType}</span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Story */}
          {memory.story && memory.story.trim() && (
            <div className="space-y-3">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                About This Memory
              </h3>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-foreground leading-relaxed whitespace-pre-wrap break-words" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
                  {isStoryExpanded || memory.story.length <= 300
                    ? memory.story
                    : `${memory.story.substring(0, 300).trim()}...`}
                </p>
                {memory.story.length > 300 && (
                  <button
                    onClick={() => setIsStoryExpanded(!isStoryExpanded)}
                    className="text-primary hover:underline text-sm font-medium mt-2"
                  >
                    {isStoryExpanded ? 'Show less' : 'more...'}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Collection Files - Show all files in this memory/collection */}
          {hasMultipleFiles && (
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">
                Files in this Memory ({files.length})
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                {files.map((file, index) => {
                  const fileType = file.fileType?.toLowerCase() || 'document';
                  const isCurrentFile = index === safeIndex;

                  return (
                    <div
                      key={file.id || index}
                      className={`border-2 rounded-lg p-2 text-center hover:bg-muted/50 cursor-pointer transition-all ${isCurrentFile ? 'border-primary bg-primary/10' : 'border-muted'
                        }`}
                      onClick={() => setCurrentFileIndex(index)}
                    >
                      {fileType === 'image' && file.s3Url ? (
                        <div className="aspect-square overflow-hidden rounded mb-2">
                          <img
                            src={file.s3Url}
                            alt={file.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="aspect-square flex items-center justify-center bg-muted rounded mb-2">
                          {fileType === 'video' ? (
                            <Video className="h-8 w-8 text-muted-foreground" />
                          ) : fileType === 'audio' ? (
                            <Music className="h-8 w-8 text-muted-foreground" />
                          ) : (
                            <FileText className="h-8 w-8 text-muted-foreground" />
                          )}
                        </div>
                      )}
                      <p className="text-xs truncate">{file.name}</p>
                      {isCurrentFile && (
                        <Badge variant="default" className="text-xs mt-1">Viewing</Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Family Connection */}
          <div className="bg-primary/5 rounded-lg p-4">
            <h4 className="font-medium mb-2">Family Tree Connection</h4>
            <p className="text-sm text-muted-foreground">
              This memory is linked to <strong>{memory.relation}</strong> in your family tree.
            </p>
            {/* <Button variant="link" className="p-0 h-auto mt-2">
              View in Family Tree →
            </Button> */}
          </div>
        </div>
      </DialogContent>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Memory?</AlertDialogTitle>
            <AlertDialogDescription>
              {files.length <= 1 ? (
                <>
                  This memory will be permanently deleted and cannot be recovered.
                  Are you sure you want to continue?
                </>
              ) : (
                <>
                  This will permanently delete this memory and all {files.length} files associated with it.
                  All the contents of this memory will be removed and cannot be recovered.
                  Are you sure you want to continue?
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Memory
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Custom Expanded View Overlay for iOS and fallback */}
      {isExpandedView && displayUrl && (
        <div
          className="fixed inset-0 bg-black flex items-center justify-center"
          style={{ zIndex: 99999 }}
        >
          {/* Close button - top right, white background for visibility */}
          <a
            href="#"
            className="absolute flex items-center justify-center bg-white rounded-full shadow-lg"
            style={{
              top: '16px',
              right: '16px',
              width: '40px',
              height: '40px',
              zIndex: 100000,
              WebkitTapHighlightColor: 'rgba(0,0,0,0)'
            }}
            onClick={(e) => {
              e.preventDefault();
              setIsExpandedView(false);
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              setIsExpandedView(false);
            }}
          >
            <X className="h-5 w-5 text-black" />
          </a>

          {(currentFileType === 'photo' || currentFileType === 'image') && (
            <img
              src={displayUrl}
              alt={currentFile?.name || memory?.title || 'Memory'}
              style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain' }}
            />
          )}

          {currentFileType === 'video' && (
            <video
              src={displayUrl}
              controls
              autoPlay
              playsInline
              style={{ maxWidth: '100%', maxHeight: '80vh' }}
            >
              Your browser does not support the video tag.
            </video>
          )}

          {/* Navigation buttons in expanded view */}
          {hasMultipleFiles && (
            <>
              <a
                href="#"
                className="absolute flex items-center justify-center bg-white/90 rounded-full shadow-lg"
                style={{
                  left: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '40px',
                  height: '40px',
                  zIndex: 100000
                }}
                onClick={(e) => {
                  e.preventDefault();
                  handlePrevFile();
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  handlePrevFile();
                }}
              >
                <ChevronLeft className="h-5 w-5 text-black" />
              </a>
              <a
                href="#"
                className="absolute flex items-center justify-center bg-white/90 rounded-full shadow-lg"
                style={{
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '40px',
                  height: '40px',
                  zIndex: 100000
                }}
                onClick={(e) => {
                  e.preventDefault();
                  handleNextFile();
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  handleNextFile();
                }}
              >
                <ChevronRight className="h-5 w-5 text-black" />
              </a>
            </>
          )}

          {/* File counter */}
          {hasMultipleFiles && (
            <div
              className="absolute bg-black/70 text-white px-4 py-2 rounded-full text-sm font-medium"
              style={{ bottom: '16px', left: '50%', transform: 'translateX(-50%)' }}
            >
              {safeIndex + 1} / {files.length}
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
};

export default ViewMemoryModal;