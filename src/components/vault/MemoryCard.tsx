import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Share2,
  Image,
  Video,
  Music,
  FileText,
  Receipt,
  Award,
  Heart,
  Calendar,
  User,
  Users,
  Film,
  PlayCircle,
  Layers,
  Settings2,
  Clock,
  UserCircle,
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import vaultService, { TaggedUser } from '@/api/vaultService';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PermissionGate } from '@/components/common/PermissionGate';
import { FEATURES } from '@/config/permissionConfig';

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
  fileCount?: number; // Number of files in the collection
  files?: any[]; // Array of files in the collection
  // Sharing info
  sharedByUserId?: string; // For "shared with me" items
  sharedByUserName?: string;
  expiresAt?: string | null;
  unlimited?: boolean;
  expired?: boolean;
  // Tag info
  taggedByUserId?: string; // For "tagged to me" items
  taggedByUserName?: string;
}

interface MemoryCardProps {
  memory: Memory;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onShare?: (memory: Memory) => void;
  onManageShares?: (memory: Memory) => void; // For managing existing shares
  viewMode?: 'grid' | 'list';
  isViewOnly?: boolean;
  isOwner?: boolean; // True if current user owns this memory (for shared/tagged items)
  shareContext?: 'shared-with-me' | 'shared-by-me' | 'tagged-with-me' | 'tagged-by-me' | null;
}

// Helper function to truncate user IDs for display
const truncateId = (id: string) => id.length > 8 ? `${id.slice(0, 8)}...` : id;

export const MemoryCard: React.FC<MemoryCardProps> = ({
  memory,
  onView,
  onEdit,
  onDelete,
  onShare,
  onManageShares,
  viewMode = 'grid',
  isViewOnly = false,
  isOwner = true,
  shareContext = null,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [resolvedTaggedUsers, setResolvedTaggedUsers] = useState<TaggedUser[]>([]);

  // Reset image load error when memory changes
  useEffect(() => {
    setImageLoadError(false);
  }, [memory.id]);

  // Fetch user details for taggedUserIds if not already resolved
  useEffect(() => {
    const fetchTaggedUsers = async () => {
      // If we already have taggedUsers, use those
      if (memory.taggedUsers && memory.taggedUsers.length > 0) {
        setResolvedTaggedUsers(memory.taggedUsers);
        return;
      }

      // If we have taggedUserIds but no taggedUsers, fetch the user details
      if (memory.taggedUserIds && memory.taggedUserIds.length > 0) {
        try {
          const response = await vaultService.getUsersByIds(memory.taggedUserIds);
          if (response.success && response.data) {
            setResolvedTaggedUsers(response.data);
          }
        } catch (error) {
          console.error('[MemoryCard] Error fetching tagged users:', error);
          setResolvedTaggedUsers([]);
        }
      } else {
        setResolvedTaggedUsers([]);
      }
    };

    fetchTaggedUsers();
  }, [memory.id, memory.taggedUsers, memory.taggedUserIds]);

  const getTypeIcon = (type: string) => {
    const lowerType = type.toLowerCase();
    if (lowerType === 'memory') {
      return <Layers className="h-4 w-4" />;
    }
    if (lowerType === 'photo' || lowerType === 'image') {
      return <Image className="h-4 w-4" />;
    }
    if (lowerType === 'video') {
      return <Video className="h-4 w-4" />;
    }
    if (lowerType === 'audio') {
      return <Music className="h-4 w-4" />;
    }
    if (lowerType === 'document') {
      return <FileText className="h-4 w-4" />;
    }
    if (lowerType === 'receipt') {
      return <Receipt className="h-4 w-4" />;
    }
    if (lowerType === 'award') {
      return <Award className="h-4 w-4" />;
    }
    return <FileText className="h-4 w-4" />;
  };

  const handleShare = () => {
    // This will be handled by the parent component
    if (onShare) onShare(memory);
  };

  // Generate thumbnail based on file type
  const renderThumbnail = () => {
    const type = memory.type.toLowerCase();

    // Images - show actual image
    if ((type === 'photo' || type === 'image') && memory.s3Url) {
      if (imageLoadError) {
        return (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
            <div className="text-center">
              <Image className="h-16 w-16 mx-auto text-blue-400" />
            </div>
          </div>
        );
      }

      return (
        <img
          src={memory.s3Url}
          alt={memory.title}
          className="w-full h-full object-cover"
          onError={() => setImageLoadError(true)}
        />
      );
    }

    // Videos - show video thumbnail with play button
    if (type === 'video') {
      return (
        <div className="w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center relative">
          <div className="text-center">
            <PlayCircle className="h-20 w-20 text-gray-500 mx-auto mb-2" />
            <p className="text-xs font-medium text-gray-500">VIDEO</p>
          </div>
        </div>
      );
    }

    // Audio - show audio waveform style
    if (type === 'audio') {
      return (
        <div className="w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
          <div className="text-center">
            <Music className="h-16 w-16 text-gray-400 mx-auto mb-2" />
            <div className="flex gap-0.5 justify-center mb-2">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-gray-400 rounded-full"
                  style={{ height: `${Math.random() * 20 + 10}px` }}
                ></div>
              ))}
            </div>
            <p className="text-xs font-medium text-gray-500">AUDIO</p>
          </div>
        </div>
      );
    }

    // Documents - show document icon
    if (type === 'document') {
      return (
        <div className="w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
          <div className="text-center">
            <div className="relative inline-block">
              <FileText className="h-16 w-16 text-gray-400" />
              <div className="absolute inset-0 flex flex-col items-center justify-center pt-4 gap-1">
                <div className="w-6 h-0.5 bg-gray-300 rounded"></div>
                <div className="w-6 h-0.5 bg-gray-300 rounded"></div>
                <div className="w-4 h-0.5 bg-gray-300 rounded"></div>
              </div>
            </div>
            <p className="text-xs font-medium text-gray-500 mt-2">DOCUMENT</p>
          </div>
        </div>
      );
    }

    // Others - show generic file icon
    return (
      <div className="w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          {getTypeIcon(memory.type)}
          <p className="text-xs font-medium text-gray-600 mt-2">{memory.type.toUpperCase()}</p>
        </div>
      </div>
    );
  };

  // List view layout - Image on top, content below
  if (viewMode === 'list') {
    return (
      <Card
        className="group transition-all duration-300 hover:shadow-lg cursor-pointer overflow-hidden border border-gray-200 bg-orange-50/30 shadow-sm hover:shadow-md rounded-xl hover:-translate-y-1"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onView}
      >
        {/* Image Section */}
        <div className="relative w-full h-56 bg-muted">
          {renderThumbnail()}

          {/* More actions dropdown - top right */}
          <div className="absolute top-3 right-3 z-10" onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 bg-white/90 backdrop-blur-md hover:bg-white shadow-md transition-all duration-200 hover:scale-110 rounded-full"
                >
                  <MoreHorizontal className="h-4 w-4 text-gray-700" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onView(); }}>
                  <Eye className="h-4 w-4 mr-2" />
                  View
                </DropdownMenuItem>
                {!isViewOnly && isOwner && (
                  <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="update">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(); }}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                  </PermissionGate>
                )}
                {!isViewOnly && isOwner && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleShare(); }}>
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </DropdownMenuItem>
                )}
                {!isViewOnly && isOwner && onManageShares && shareContext === 'shared-by-me' && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onManageShares(memory); }}>
                    <Settings2 className="h-4 w-4 mr-2" />
                    Manage Shares
                  </DropdownMenuItem>
                )}
                {!isViewOnly && isOwner && (
                  <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="delete">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDelete(); }} className="text-destructive">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </PermissionGate>
                )}
                {/* Non-owner context info */}
                {shareContext && !isOwner && (
                  <>
                    <DropdownMenuSeparator />
                    <div className="px-2 py-1.5 text-xs text-muted-foreground">
                      {shareContext === 'shared-with-me' && memory.sharedByUserName && (
                        <div className="flex items-center gap-1">
                          <UserCircle className="h-3 w-3" />
                          Shared by {memory.sharedByUserName}
                        </div>
                      )}
                      {shareContext === 'tagged-with-me' && memory.taggedByUserName && (
                        <div className="flex items-center gap-1">
                          <UserCircle className="h-3 w-3" />
                          Tagged by {memory.taggedByUserName}
                        </div>
                      )}
                      {shareContext === 'shared-with-me' && memory.expiresAt && !memory.unlimited && (
                        <div className="flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          Expires: {new Date(memory.expiresAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* File count badge - top left */}
          {memory.fileCount && memory.fileCount > 1 && (
            <div className="absolute top-3 left-3 z-10">
              <Badge variant="secondary" className="bg-black/70 backdrop-blur-md text-white border-0 shadow-md font-medium">
                <Image className="h-3 w-3 mr-1" />
                {memory.fileCount}
              </Badge>
            </div>
          )}
        </div>

        {/* Content Section Below Image */}
        <CardContent className="p-4 bg-white/80">
          <div className="space-y-2">
            {/* Title */}
            <h3 className="font-semibold text-lg line-clamp-2 text-gray-900">{memory.title}</h3>

            {/* Event */}
            {memory.event && memory.event.trim() && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="font-medium">{memory.event}</span>
              </div>
            )}

            {/* Relation */}
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <User className="h-4 w-4" />
              <span>{memory.relation}</span>
            </div>

            {/* Year */}
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Calendar className="h-4 w-4" />
              <span>{memory.year}</span>
            </div>

            {/* Tags */}
            {memory.tags && memory.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1 overflow-hidden">
                {memory.tags.slice(0, 3).map((tag, index) => (
                  <Badge key={index} variant="alternative" className="text-xs bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 font-medium px-2 py-0.5 max-w-[100px] truncate">
                    {tag}
                  </Badge>
                ))}
                {memory.tags.length > 3 && (
                  <Badge variant="alternative" className="text-xs bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 font-medium px-2 py-0.5">
                    +{memory.tags.length - 3}
                  </Badge>
                )}
              </div>
            )}

            {/* Tagged Users - Display resolved tagged users */}
            {resolvedTaggedUsers.length > 0 && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1.5 pt-1 cursor-default min-w-0 overflow-hidden">
                      <Users className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <span className="text-sm text-gray-600 truncate">
                        {resolvedTaggedUsers.length <= 2
                          ? resolvedTaggedUsers.map(u => u.userName).join(', ')
                          : `${resolvedTaggedUsers[0].userName}, ${resolvedTaggedUsers[1].userName} +${resolvedTaggedUsers.length - 2}`
                        }
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[250px]">
                    <p className="text-sm break-words">
                      Tagged: {resolvedTaggedUsers.map(u => u.userName).join(', ')}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Grid view layout (default)
  return (
    <Card
      className="group transition-all duration-300 hover:shadow-lg hover:scale-[1.02] cursor-pointer border border-gray-200 bg-orange-50/30 shadow-sm hover:shadow-md rounded-xl overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onView}
    >
      <CardHeader className="p-0">
        <div className="relative aspect-[4/3] bg-muted rounded-t-lg overflow-hidden">
          {renderThumbnail()}

          {/* Overlay actions on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/50 to-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
            <div className="flex gap-3">
              <Button
                size="sm"
                variant="secondary"
                onClick={(e) => { e.stopPropagation(); onView(); }}
                className="bg-white/90 backdrop-blur-md hover:bg-white hover:scale-110 transition-all duration-200 shadow-lg"
              >
                <Eye className="h-4 w-4 text-gray-700" />
              </Button>
              {!isViewOnly && isOwner && (
                <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="update">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={(e) => { e.stopPropagation(); onEdit(); }}
                    className="bg-white/90 backdrop-blur-md hover:bg-white hover:scale-110 transition-all duration-200 shadow-lg"
                  >
                    <Edit className="h-4 w-4 text-gray-700" />
                  </Button>
                </PermissionGate>
              )}
              {!isViewOnly && isOwner && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={(e) => { e.stopPropagation(); onShare && onShare(memory); }}
                  className="bg-white/90 backdrop-blur-md hover:bg-white hover:scale-110 transition-all duration-200 shadow-lg"
                >
                  <Share2 className="h-4 w-4 text-gray-700" />
                </Button>
              )}
              {!isViewOnly && isOwner && (
                <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="delete">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={(e) => { e.stopPropagation(); onDelete(); }}
                    className="bg-white/90 backdrop-blur-md hover:bg-white hover:scale-110 transition-all duration-200 shadow-lg"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </PermissionGate>
              )}
            </div>
          </div>

          {/* Type indicator - moved to bottom-right to avoid checkbox overlap */}
          <div className="absolute bottom-2 right-2">
            <Badge variant="secondary" className="bg-white/95 backdrop-blur-md text-gray-700 shadow-md border-0 font-medium">
              {getTypeIcon(memory.type)}
              <span className="ml-1 capitalize">{memory.type}</span>
            </Badge>
          </div>

          {/* File count badge (like Google Photos) */}
          {memory.fileCount && memory.fileCount > 1 && (
            <div className="absolute bottom-2 left-2">
              <Badge variant="secondary" className="bg-black/70 backdrop-blur-md text-white border-0 shadow-md font-medium">
                <Image className="h-3 w-3 mr-1" />
                {memory.fileCount}
              </Badge>
            </div>
          )}

          {/* More actions dropdown */}
          <div className="absolute top-2 right-2" onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 bg-white/90 backdrop-blur-md hover:bg-white shadow-md transition-all duration-200 hover:scale-110 rounded-full"
                >
                  <MoreHorizontal className="h-4 w-4 text-gray-700" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onView(); }}>
                  <Eye className="h-4 w-4 mr-2" />
                  View
                </DropdownMenuItem>
                {/* Owner actions: Edit, Share, Manage Shares, Delete */}
                {!isViewOnly && isOwner && (
                  <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="update">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(); }}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                  </PermissionGate>
                )}
                {!isViewOnly && isOwner && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleShare(); }}>
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </DropdownMenuItem>
                )}
                {!isViewOnly && isOwner && onManageShares && shareContext === 'shared-by-me' && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onManageShares(memory); }}>
                    <Settings2 className="h-4 w-4 mr-2" />
                    Manage Shares
                  </DropdownMenuItem>
                )}
                {!isViewOnly && isOwner && (
                  <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="delete">
                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDelete(); }} className="text-destructive">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </PermissionGate>
                )}
                {/* Non-owner context info */}
                {shareContext && !isOwner && (
                  <>
                    <DropdownMenuSeparator />
                    <div className="px-2 py-1.5 text-xs text-muted-foreground">
                      {shareContext === 'shared-with-me' && memory.sharedByUserName && (
                        <div className="flex items-center gap-1">
                          <UserCircle className="h-3 w-3" />
                          Shared by {memory.sharedByUserName}
                        </div>
                      )}
                      {shareContext === 'tagged-with-me' && memory.taggedByUserName && (
                        <div className="flex items-center gap-1">
                          <UserCircle className="h-3 w-3" />
                          Tagged by {memory.taggedByUserName}
                        </div>
                      )}
                      {shareContext === 'shared-with-me' && memory.expiresAt && !memory.unlimited && (
                        <div className="flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          Expires: {new Date(memory.expiresAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-3 space-y-1.5">
        {/* Title */}
        <h3 className="font-semibold text-sm line-clamp-2 text-gray-900">{memory.title}</h3>

        {/* Event */}
        {memory.event && memory.event.trim() && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="font-medium">{memory.event.slice(0,136)}</span>
          </div>
        )}

        {/* Metadata */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <User className="h-3.5 w-3.5" />
            <span>{memory.relation}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <Calendar className="h-3.5 w-3.5" />
            <span>{memory.year}</span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 overflow-hidden">
          {memory.tags.slice(0, 2).map((tag, index) => (
            <Badge key={index} variant="alternative" className="text-xs bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 font-medium px-2 py-0.5 max-w-[80px] truncate">
              {tag}
            </Badge>
          ))}
          {memory.tags.length > 2 && (
            <Badge variant="alternative" className="text-xs bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 font-medium px-2 py-0.5">
              +{memory.tags.length - 2}
            </Badge>
          )}
        </div>

        {/* Tagged Users - Display resolved tagged users */}
        {resolvedTaggedUsers.length > 0 && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 pt-1 cursor-default min-w-0 overflow-hidden">
                  <Users className="h-3.5 w-3.5 text-gray-500 flex-shrink-0" />
                  <span className="text-xs text-gray-600 truncate">
                    {resolvedTaggedUsers.length <= 2
                      ? resolvedTaggedUsers.map(u => u.userName).join(', ')
                      : `${resolvedTaggedUsers[0].userName}, ${resolvedTaggedUsers[1].userName} +${resolvedTaggedUsers.length - 2}`
                    }
                  </span>
                </div>
              </TooltipTrigger>
              <TooltipContent className="max-w-[200px]">
                <p className="text-sm break-words">
                  Tagged: {resolvedTaggedUsers.map(u => u.userName).join(', ')}
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        {/* Story preview */}
        {memory.story && memory.story.trim() && (
          <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
            {memory.story}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default MemoryCard;