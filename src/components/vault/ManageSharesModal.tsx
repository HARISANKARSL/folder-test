import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Share2,
  Users,
  Calendar,
  Loader2,
  Clock,
  Infinity,
  AlertCircle,
  UserMinus,
  Edit3,
  Check,
  XCircle,
  Sparkles,
  Mail,
  UserPlus,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import vaultService, { ShareRecord, TaggedUser } from '@/api/vaultService';
import { UserTagSelector } from './UserTagSelector';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Memory {
  id: string;
  title: string;
  thumbnail?: string;
  type?: string;
}

interface ManageSharesModalProps {
  isOpen: boolean;
  onClose: () => void;
  memory: Memory | null;
  onSharesUpdated?: () => void;
}

const ManageSharesModal: React.FC<ManageSharesModalProps> = ({
  isOpen,
  onClose,
  memory,
  onSharesUpdated,
}) => {
  const [shares, setShares] = useState<ShareRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingShareId, setEditingShareId] = useState<string | null>(null);
  const [editHasExpiry, setEditHasExpiry] = useState(false);
  const [editExpiryDate, setEditExpiryDate] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [revokeConfirm, setRevokeConfirm] = useState<{ itemId: string; sharedWithUserId: string; userName: string } | null>(null);
  const [isRevoking, setIsRevoking] = useState(false);

  // Add new share states
  const [showAddSection, setShowAddSection] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<TaggedUser[]>([]);
  const [newShareHasExpiry, setNewShareHasExpiry] = useState(false);
  const [newShareExpiryDate, setNewShareExpiryDate] = useState('');
  const [isSharing, setIsSharing] = useState(false);

  const { toast } = useToast();
  const { user } = useAuth();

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

  const loadShares = useCallback(async () => {
    if (!memory) return;

    setIsLoading(true);
    try {
      const response = await vaultService.getSharesForItem(memory.id);
      if (response.success && response.data) {
        setShares(response.data);
      }
    } catch (error: any) {
      console.error('Error loading shares:', error);
      toast({
        title: "Error",
        description: "Failed to load shares. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [memory, toast]);

  useEffect(() => {
    if (isOpen && memory) {
      loadShares();
      setShowAddSection(false);
      setSelectedUsers([]);
      setNewShareHasExpiry(false);
      setNewShareExpiryDate('');
    }
  }, [isOpen, memory, loadShares]);

  // Get IDs of users who already have access (non-expired)
  const alreadySharedUserIds = shares.filter(s => !s.expired).map(s => s.sharedWithUserId);

  const handleStartEdit = (share: ShareRecord) => {
    setEditingShareId(share.id);
    setEditHasExpiry(!share.unlimited);
    if (share.expiresAt) {
      const expiryDate = new Date(share.expiresAt);
      setEditExpiryDate(expiryDate.toISOString().split('T')[0]);
    } else {
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 7);
      setEditExpiryDate(defaultDate.toISOString().split('T')[0]);
    }
  };

  const handleCancelEdit = () => {
    setEditingShareId(null);
    setEditHasExpiry(false);
    setEditExpiryDate('');
  };

  const handleSaveExpiry = async (shareId: string) => {
    setIsUpdating(true);
    try {
      let expiresAt: string | null = null;
      if (editHasExpiry && editExpiryDate) {
        // Format: date only with time as 00:00:00
        expiresAt = `${editExpiryDate}T00:00:00.000Z`;
      }

      const response = await vaultService.updateShareExpiration(shareId, expiresAt);
      if (response.success) {
        toast({
          title: "Expiration updated",
          description: editHasExpiry
            ? `Share will expire on ${new Date(expiresAt!).toLocaleDateString()}.`
            : "Share is now unlimited.",
        });
        loadShares();
        onSharesUpdated?.();
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to update expiration. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
      setEditingShareId(null);
    }
  };

  const handleRevokeShare = async () => {
    if (!revokeConfirm) return;

    setIsRevoking(true);
    try {
      // Use the correct API: /api/v1/shares/{itemId}/users/{sharedWithUserId}
      const response = await vaultService.revokeShareByUser(revokeConfirm.itemId, revokeConfirm.sharedWithUserId);
      if (response.success) {
        toast({
          title: "Share revoked",
          description: `Access for ${revokeConfirm.userName} has been revoked.`,
        });
        loadShares();
        onSharesUpdated?.();
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to revoke share. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRevoking(false);
      setRevokeConfirm(null);
    }
  };

  const handleRevokeAll = async () => {
    if (!memory) return;

    setIsRevoking(true);
    try {
      const response = await vaultService.revokeAllShares(memory.id);
      if (response.success) {
        toast({
          title: "All shares revoked",
          description: "Access has been revoked for all users.",
        });
        loadShares();
        onSharesUpdated?.();
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to revoke all shares. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRevoking(false);
    }
  };

  // Add new share handler
  const handleAddShare = async () => {
    if (!memory || selectedUsers.length === 0) return;

    setIsSharing(true);
    try {
      let expiresAt: string | null = null;
      if (newShareHasExpiry && newShareExpiryDate) {
        // Format: date only with time as 00:00:00
        expiresAt = `${newShareExpiryDate}T00:00:00.000Z`;
      }

      const userIds = selectedUsers.map(u => u.userId);
      const response = await vaultService.shareWithUsers(memory.id, userIds, expiresAt);

      if (response.success) {
        toast({
          title: "Memory shared",
          description: `Successfully shared with ${selectedUsers.length} user${selectedUsers.length > 1 ? 's' : ''}.`,
        });
        setSelectedUsers([]);
        setNewShareHasExpiry(false);
        setNewShareExpiryDate('');
        setShowAddSection(false);
        loadShares();
        onSharesUpdated?.();
      }
    } catch (error: any) {
      toast({
        title: "Share failed",
        description: "Failed to share memory. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSharing(false);
    }
  };

  const handleNewShareExpiryToggle = (checked: boolean) => {
    setNewShareHasExpiry(checked);
    if (checked && !newShareExpiryDate) {
      setNewShareExpiryDate(getDefaultExpiryDate());
    }
  };

  const formatExpiryDate = (expiresAt: string | null, expired: boolean, unlimited: boolean) => {
    if (unlimited) return { text: 'Unlimited access', icon: <Infinity className="h-3 w-3" />, color: 'text-emerald-600', bg: 'bg-emerald-50' };
    if (expired) return { text: 'Expired', icon: <XCircle className="h-3 w-3" />, color: 'text-red-600', bg: 'bg-red-50' };
    if (expiresAt) {
      const date = new Date(expiresAt);
      const now = new Date();
      const daysLeft = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      return {
        text: daysLeft <= 0 ? 'Expired' : `Expires ${formattedDate}`,
        icon: <Clock className="h-3 w-3" />,
        color: daysLeft <= 3 ? 'text-orange-600' : 'text-blue-600',
        bg: daysLeft <= 3 ? 'bg-orange-50' : 'bg-blue-50'
      };
    }
    return { text: 'Unknown', icon: <AlertCircle className="h-3 w-3" />, color: 'text-gray-500', bg: 'bg-gray-50' };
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
    <>
      <Dialog open={isOpen} onOpenChange={() => onClose()}>
        <DialogContent variant="glass" className="sm:max-w-lg max-h-[85vh] flex flex-col border-white/20 shadow-2xl rounded-2xl overflow-hidden">
          <DialogHeader className="pb-2">
            <DialogTitle className="flex items-center gap-2.5 text-lg">
              <div className="p-2 rounded-xl bg-gradient-to-br from-orange-400/90 to-amber-500/90 shadow-lg shadow-orange-500/20 backdrop-blur-sm">
                <Users className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                Manage Shares
              </span>
            </DialogTitle>
          </DialogHeader>

          {/* Memory Preview - Glass Card */}
          <div className="relative overflow-hidden rounded-xl bg-white/40 backdrop-blur-md border border-white/50 p-3 flex-shrink-0 shadow-sm">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400/20 to-amber-400/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0 border border-orange-200/50">
                <Sparkles className="h-4 w-4 text-orange-500" />
              </div>
              <div className="min-w-0 flex-1 overflow-hidden">
                <h4 className="font-semibold text-sm text-gray-800 truncate max-w-full">{memory.title}</h4>
                <p className="text-xs text-gray-500">
                  {shares.filter(s => !s.expired).length} {shares.filter(s => !s.expired).length === 1 ? 'person' : 'people'} with access
                </p>
              </div>
              {shares.filter(s => !s.expired).length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:text-red-700 hover:bg-red-500/10 border-red-200/50 rounded-lg text-xs backdrop-blur-sm"
                  onClick={handleRevokeAll}
                  disabled={isRevoking}
                >
                  <UserMinus className="h-3 w-3 mr-1" />
                  Revoke All
                </Button>
              )}
            </div>
          </div>

          {/* Add New Share Section */}
          <div className="flex-shrink-0">
            {!showAddSection ? (
              <Button
                variant="outline"
                onClick={() => setShowAddSection(true)}
                className="w-full h-10 rounded-xl border-dashed border-orange-300/50 text-orange-600 hover:bg-orange-500/10 hover:border-orange-400/50 backdrop-blur-sm bg-white/30"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Add people to share with
              </Button>
            ) : (
              <div className="p-4 rounded-xl bg-white/40 backdrop-blur-md border border-white/50 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-orange-500" />
                    Share with new members
                  </Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowAddSection(false);
                      setSelectedUsers([]);
                      setNewShareHasExpiry(false);
                    }}
                    className="h-7 px-2 text-xs text-gray-500 hover:bg-white/50"
                  >
                    Cancel
                  </Button>
                </div>

                <UserTagSelector
                  selectedUsers={selectedUsers}
                  onUsersChange={setSelectedUsers}
                  placeholder="Search FamilyaConnect users..."
                  disabled={isSharing}
                  excludeUserId={user?.id}
                  excludeUserIds={alreadySharedUserIds}
                />

                {/* Expiry for new share */}
                <div className="flex items-center justify-between py-2">
                  <Label className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="h-3.5 w-3.5" />
                    Set expiration
                  </Label>
                  <Switch
                    checked={newShareHasExpiry}
                    onCheckedChange={handleNewShareExpiryToggle}
                    disabled={isSharing}
                    className="data-[state=unchecked]:bg-gray-300/70 data-[state=checked]:bg-orange-500"
                  />
                </div>

                {newShareHasExpiry && (
                  <Input
                    type="date"
                    min={getMinDate()}
                    value={newShareExpiryDate}
                    onChange={(e) => setNewShareExpiryDate(e.target.value)}
                    className="h-9 text-sm bg-white/60 backdrop-blur-sm border-white/50 rounded-lg"
                    disabled={isSharing}
                  />
                )}

                <Button
                  onClick={handleAddShare}
                  disabled={selectedUsers.length === 0 || isSharing}
                  className="w-full h-9 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-lg shadow-orange-500/25"
                >
                  {isSharing ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Share2 className="h-4 w-4 mr-2" />
                  )}
                  Share{selectedUsers.length > 0 ? ` with ${selectedUsers.length}` : ''}
                </Button>
              </div>
            )}
          </div>

          {/* Shares List */}
          <div className="flex-1 overflow-y-auto min-h-0 py-2">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
                <p className="text-sm text-gray-500">Loading shares...</p>
              </div>
            ) : shares.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <div className="p-3 rounded-full bg-white/40 backdrop-blur-sm border border-white/50">
                  <Users className="h-6 w-6 text-gray-400" />
                </div>
                <p className="text-sm text-gray-500">No shares yet</p>
                <p className="text-xs text-gray-400">Click above to share with someone</p>
              </div>
            ) : (
              <div className="space-y-2">
                {shares.map((share) => {
                  const expiry = formatExpiryDate(share.expiresAt, share.expired, share.unlimited);
                  const isEditing = editingShareId === share.id;
                  const displayName = getUserDisplayName(share);
                  const initials = getUserInitials(share);

                  return (
                    <div
                      key={share.id}
                      className={`rounded-xl border backdrop-blur-sm transition-all duration-200 ${
                        share.expired
                          ? 'bg-red-500/10 border-red-200/50'
                          : 'bg-white/40 border-white/50 hover:border-white/70 hover:bg-white/50'
                      }`}
                    >
                      <div className="p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            {/* Avatar */}
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-semibold backdrop-blur-sm ${
                              share.expired
                                ? 'bg-red-500/20 text-red-600'
                                : 'bg-gradient-to-br from-orange-400/20 to-amber-400/20 text-orange-600 border border-orange-200/50'
                            }`}>
                              {initials}
                            </div>

                            {/* User Info */}
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm text-gray-800 truncate">
                                {displayName}
                              </p>
                              {share.sharedWithUserEmail && share.sharedWithUserName && (
                                <p className="text-xs text-gray-400 truncate flex items-center gap-1">
                                  <Mail className="h-3 w-3" />
                                  {share.sharedWithUserEmail}
                                </p>
                              )}
                              <div className={`inline-flex items-center gap-1 text-xs mt-1.5 px-2 py-0.5 rounded-md backdrop-blur-sm ${expiry.bg} ${expiry.color}`}>
                                {expiry.icon}
                                <span>{expiry.text}</span>
                              </div>
                            </div>
                          </div>

                          {/* Actions */}
                          {!isEditing && (
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0 rounded-lg hover:bg-white/50"
                                onClick={() => handleStartEdit(share)}
                                title="Edit expiration"
                              >
                                <Edit3 className="h-4 w-4 text-gray-400" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 w-8 p-0 rounded-lg text-red-500 hover:text-red-600 hover:bg-red-500/10"
                                onClick={() => setRevokeConfirm({ itemId: share.itemId, sharedWithUserId: share.sharedWithUserId, userName: displayName })}
                                title="Revoke access"
                              >
                                <UserMinus className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>

                        {/* Edit Expiry Form */}
                        {isEditing && (
                          <div className="mt-3 p-3 rounded-lg bg-gray-50 border border-gray-100 space-y-3">
                            <div className="flex items-center justify-between">
                              <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                Set expiration
                              </Label>
                              <Switch
                                checked={editHasExpiry}
                                onCheckedChange={setEditHasExpiry}
                                disabled={isUpdating}
                                className="data-[state=unchecked]:bg-gray-300 data-[state=checked]:bg-orange-500"
                              />
                            </div>

                            {editHasExpiry && (
                              <Input
                                type="date"
                                min={getMinDate()}
                                value={editExpiryDate}
                                onChange={(e) => setEditExpiryDate(e.target.value)}
                                className="h-9 text-sm bg-white border-gray-200 rounded-lg"
                                disabled={isUpdating}
                              />
                            )}

                            {!editHasExpiry && (
                              <p className="text-xs text-gray-500 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                                Access will be unlimited
                              </p>
                            )}

                            <div className="flex gap-2 justify-end">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={handleCancelEdit}
                                disabled={isUpdating}
                                className="h-8 px-3 rounded-lg"
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleSaveExpiry(share.id)}
                                disabled={isUpdating}
                                className="h-8 px-3 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600"
                              >
                                {isUpdating ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <>
                                    <Check className="h-4 w-4 mr-1" />
                                    Save
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

         
        </DialogContent>
      </Dialog>

      {/* Revoke Confirmation Dialog */}
      <AlertDialog open={!!revokeConfirm} onOpenChange={() => setRevokeConfirm(null)}>
        <AlertDialogContent className="glass-surface border-white/20 shadow-2xl rounded-2xl">
          <AlertDialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 rounded-xl bg-red-500/20 backdrop-blur-sm border border-red-200/50">
                <UserMinus className="h-5 w-5 text-red-600" />
              </div>
              <AlertDialogTitle className="text-lg">Revoke Access</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-gray-500">
              Are you sure you want to revoke access for <span className="font-medium text-gray-700">{revokeConfirm?.userName}</span>? They will no longer be able to view this memory.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 mt-2">
            <AlertDialogCancel
              disabled={isRevoking}
              className="rounded-xl bg-white/50 backdrop-blur-sm border-white/50 hover:bg-white/70"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRevokeShare}
              disabled={isRevoking}
              className="rounded-xl bg-red-500 hover:bg-red-600 border-0 shadow-lg shadow-red-500/25"
            >
              {isRevoking ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <UserMinus className="h-4 w-4 mr-2" />
              )}
              Revoke Access
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ManageSharesModal;
