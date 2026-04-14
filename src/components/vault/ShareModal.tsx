import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Share2, Calendar, Loader2, Sparkles, Users, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { UserTagSelector } from './UserTagSelector';
import { TaggedUser, ShareRecord } from '@/api/vaultService';
import vaultService from '@/api/vaultService';

interface Memory {
  id: string;
  title: string;
  thumbnail?: string;
  type?: string;
  relation?: string;
  year?: string;
  event?: string;
  tags?: string[];
  story?: string;
}

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  memory: Memory | null;
  onShareSuccess?: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, memory, onShareSuccess }) => {
  const [selectedUsers, setSelectedUsers] = useState<TaggedUser[]>([]);
  const [hasExpiry, setHasExpiry] = useState(false);
  const [expiryDate, setExpiryDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingShares, setExistingShares] = useState<ShareRecord[]>([]);
  const [isLoadingShares, setIsLoadingShares] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  // Fetch existing shares when modal opens
  const loadExistingShares = useCallback(async () => {
    if (!memory) return;

    setIsLoadingShares(true);
    try {
      const response = await vaultService.getSharesForItem(memory.id);
      if (response.success && response.data) {
        // Filter only active (non-expired) shares
        setExistingShares(response.data.filter(s => !s.expired));
      }
    } catch (error) {
      console.error('Error loading existing shares:', error);
    } finally {
      setIsLoadingShares(false);
    }
  }, [memory]);

  useEffect(() => {
    if (isOpen && memory) {
      loadExistingShares();
    }
  }, [isOpen, memory, loadExistingShares]);

  // Get IDs of users who already have access
  const alreadySharedUserIds = existingShares.map(s => s.sharedWithUserId);

  // Get minimum date (today)
  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Get default expiry date (7 days from now)
  const getDefaultExpiryDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toISOString().split('T')[0];
  };

  const handleShare = async () => {
    if (!memory || selectedUsers.length === 0) {
      toast({
        title: "No users selected",
        description: "Please select at least one user to share with.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Calculate expiration date - time as 00:00:00
      let expiresAt: string | null = null;
      if (hasExpiry && expiryDate) {
        expiresAt = `${expiryDate}T00:00:00.000Z`;
      }

      const userIds = selectedUsers.map(u => u.userId);
      const response = await vaultService.shareWithUsers(memory.id, userIds, expiresAt);

      if (response.success) {
        toast({
          title: "Memory shared",
          description: `Successfully shared with ${selectedUsers.length} user${selectedUsers.length > 1 ? 's' : ''}.`,
        });

        if (onShareSuccess) {
          onShareSuccess();
        }

        handleClose();
      } else {
        throw new Error(response.message || 'Failed to share memory');
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to share memory. Please try again.';
      toast({
        title: "Share failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedUsers([]);
    setHasExpiry(false);
    setExpiryDate('');
    setIsSubmitting(false);
    setExistingShares([]);
    onClose();
  };

  const handleExpiryToggle = (checked: boolean) => {
    setHasExpiry(checked);
    if (checked && !expiryDate) {
      setExpiryDate(getDefaultExpiryDate());
    }
  };

  const getUserDisplayName = (share: ShareRecord) => {
    if (share.sharedWithUserName) return share.sharedWithUserName;
    if (share.sharedWithUserEmail) return share.sharedWithUserEmail;
    return `User ${share.sharedWithUserId?.slice(0, 8)}...`;
  };

  const getUserInitials = (share: ShareRecord) => {
    if (share.sharedWithUserName) {
      return share.sharedWithUserName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return share.sharedWithUserEmail?.[0]?.toUpperCase() || 'U';
  };

  if (!memory) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-white border border-gray-100 shadow-xl rounded-2xl">
        <DialogHeader className="pb-2">
          <DialogTitle className="flex items-center gap-2.5 text-lg">
            <div className="p-2 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 shadow-lg shadow-orange-200/50">
              <Share2 className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-gray-800">
              Share Memory
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Memory Preview */}
          <div className="rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 p-3 overflow-hidden">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center flex-shrink-0">
                <Sparkles className="h-4 w-4 text-orange-500" />
              </div>
              <div className="flex-1 min-w-0 overflow-hidden">
                <h4 className="font-semibold text-sm text-gray-800 truncate">{memory.title}</h4>
                <p className="text-xs text-gray-500 truncate">
                  {memory.relation && `${memory.relation} `}
                  {memory.year && `• ${memory.year}`}
                </p>
              </div>
            </div>
          </div>

          {/* Already Shared With */}
          {existingShares.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                <Check className="w-3 h-3 text-green-500" />
                Already shared with
              </Label>
              <div className="flex flex-wrap gap-1.5">
                {existingShares.map((share) => (
                  <div
                    key={share.id}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-green-50 border border-green-100 text-xs"
                  >
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center text-[10px] font-semibold text-green-700">
                      {getUserInitials(share)}
                    </div>
                    <span className="text-green-700 font-medium max-w-[100px] truncate">
                      {getUserDisplayName(share)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* User Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-gray-400" />
              Share with new members
            </Label>
            <UserTagSelector
              selectedUsers={selectedUsers}
              onUsersChange={setSelectedUsers}
              placeholder="Search FamilyaConnect users..."
              disabled={isSubmitting || isLoadingShares}
              excludeUserId={user?.id}
              excludeUserIds={alreadySharedUserIds}
            />
          </div>

          {/* Expiry Settings */}
          <div className="space-y-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                <Calendar className="h-4 w-4 text-gray-400" />
                Set expiration
              </Label>
              <Switch
                checked={hasExpiry}
                onCheckedChange={handleExpiryToggle}
                disabled={isSubmitting}
                className="data-[state=unchecked]:bg-gray-300 data-[state=checked]:bg-orange-500"
              />
            </div>

            {hasExpiry ? (
              <div className="space-y-3 pt-1">
                <div className="space-y-1">
                  <Label className="text-xs text-gray-500">Expiration Date</Label>
                  <Input
                    type="date"
                    min={getMinDate()}
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="h-9 text-sm bg-white border-gray-200 rounded-lg"
                    disabled={isSubmitting}
                  />
                </div>
                {expiryDate && (
                  <p className="text-xs text-blue-600 flex items-center gap-1.5 bg-blue-50 rounded-lg px-2.5 py-1.5">
                    <Calendar className="h-3 w-3" />
                    Expires: {new Date(expiryDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                Access will be unlimited (no expiration)
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2.5 pt-1">
            <Button
              onClick={handleShare}
              className="flex-1 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-md"
              disabled={selectedUsers.length === 0 || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sharing...
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4 mr-2" />
                  Share{selectedUsers.length > 0 ? ` with ${selectedUsers.length}` : ''}
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
              className="h-10 px-5 rounded-xl border-gray-200"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareModal;
