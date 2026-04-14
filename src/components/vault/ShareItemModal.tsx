import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import {
  Users,
  Link2,
  Copy,
  X,
  Globe,
  Lock,
  Eye,
  Edit,
  Share2 as ShareIcon,
} from 'lucide-react';
import { VaultFile, Permission, ShareType, ShareSettings } from '@/api/vaultService';
import vaultService from '@/api/vaultService';

interface ShareItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: VaultFile | null;
  onShareComplete?: () => void;
}

export const ShareItemModal: React.FC<ShareItemModalProps> = ({
  isOpen,
  onClose,
  item,
  onShareComplete,
}) => {
  const { toast } = useToast();
  const [shareType, setShareType] = useState<ShareType>(ShareType.PRIVATE);
  const [userEmail, setUserEmail] = useState('');
  const [userPermission, setUserPermission] = useState<Permission>(Permission.VIEW);
  const [sharedUsers, setSharedUsers] = useState<Array<{ email: string; permission: Permission }>>([]);
  const [shareLink, setShareLink] = useState<string>('');
  const [linkPermission, setLinkPermission] = useState<Permission>(Permission.VIEW);
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!item) return null;

  const handleAddUser = () => {
    if (!userEmail.trim()) {
      toast({
        title: 'Email required',
        description: 'Please enter a valid email address',
        variant: 'destructive',
      });
      return;
    }

    if (sharedUsers.some(u => u.email === userEmail)) {
      toast({
        title: 'User already added',
        description: 'This user is already in the shared list',
        variant: 'destructive',
      });
      return;
    }

    setSharedUsers([...sharedUsers, { email: userEmail, permission: userPermission }]);
    setUserEmail('');
  };

  const handleRemoveUser = (email: string) => {
    setSharedUsers(sharedUsers.filter(u => u.email !== email));
  };

  const handleGenerateLink = async () => {
    setIsGeneratingLink(true);
    try {
      const response = await vaultService.generateShareLink(item.id, linkPermission);
      if (response.success) {
        setShareLink(response.data.link);
        toast({
          title: 'Link generated',
          description: 'Shareable link has been created',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to generate share link',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingLink(false);
    }
  };

  const handleCopyLink = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink);
      toast({
        title: 'Link copied',
        description: 'Share link copied to clipboard',
      });
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const shareSettings: ShareSettings = {
        shareType,
        allowedUsers: sharedUsers.map(u => ({
          userId: u.email, // In real implementation, this would be userId
          permission: u.permission,
        })),
        linkPermission: shareType === ShareType.ANYONE_WITH_LINK ? linkPermission : undefined,
      };

      const response = await vaultService.shareItem(item.id, shareSettings);
      if (response.success) {
        toast({
          title: 'Sharing updated',
          description: 'Item sharing settings have been saved',
        });
        onShareComplete?.();
        onClose();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update sharing settings',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getPermissionIcon = (permission: Permission) => {
    switch (permission) {
      case Permission.VIEW:
        return <Eye className="h-4 w-4" />;
      case Permission.EDIT:
        return <Edit className="h-4 w-4" />;
      case Permission.SHARE:
        return <ShareIcon className="h-4 w-4" />;
      default:
        return <Eye className="h-4 w-4" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Share "{item.name}"</DialogTitle>
          <DialogDescription>
            Control who can access this {item.itemType.toLowerCase()}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-2" />
              Specific Users
            </TabsTrigger>
            <TabsTrigger value="link">
              <Link2 className="h-4 w-4 mr-2" />
              Share Link
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Privacy Setting</Label>
                <Select
                  value={shareType}
                  onValueChange={(value) => setShareType(value as ShareType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ShareType.PRIVATE}>
                      <div className="flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        <span>Private - Only you</span>
                      </div>
                    </SelectItem>
                    <SelectItem value={ShareType.SPECIFIC_USERS}>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>Specific users</span>
                      </div>
                    </SelectItem>
                    <SelectItem value={ShareType.ANYONE_WITH_LINK}>
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        <span>Anyone with the link</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {shareType === ShareType.SPECIFIC_USERS && (
                <>
                  <div className="space-y-2">
                    <Label>Add People</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Enter email address"
                        value={userEmail}
                        onChange={(e) => setUserEmail(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleAddUser()}
                      />
                      <Select
                        value={userPermission}
                        onValueChange={(value) => setUserPermission(value as Permission)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={Permission.VIEW}>View</SelectItem>
                          <SelectItem value={Permission.EDIT}>Edit</SelectItem>
                          <SelectItem value={Permission.SHARE}>Share</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button onClick={handleAddUser}>Add</Button>
                    </div>
                  </div>

                  {sharedUsers.length > 0 && (
                    <div className="space-y-2">
                      <Label>Shared With</Label>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {sharedUsers.map((user) => (
                          <div
                            key={user.email}
                            className="flex items-center justify-between p-2 border rounded-lg"
                          >
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-xs font-medium">
                                  {user.email.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <p className="text-sm font-medium">{user.email}</p>
                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  {getPermissionIcon(user.permission)}
                                  <span>{user.permission}</span>
                                </div>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveUser(user.email)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="link" className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Link Permission</Label>
                <Select
                  value={linkPermission}
                  onValueChange={(value) => setLinkPermission(value as Permission)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={Permission.VIEW}>Can view</SelectItem>
                    <SelectItem value={Permission.EDIT}>Can edit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {!shareLink ? (
                <Button
                  onClick={handleGenerateLink}
                  disabled={isGeneratingLink}
                  className="w-full"
                >
                  <Link2 className="h-4 w-4 mr-2" />
                  {isGeneratingLink ? 'Generating...' : 'Generate Share Link'}
                </Button>
              ) : (
                <div className="space-y-2">
                  <Label>Shareable Link</Label>
                  <div className="flex gap-2">
                    <Input value={shareLink} readOnly />
                    <Button onClick={handleCopyLink}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Anyone with this link can {linkPermission.toLowerCase()} this {item.itemType.toLowerCase()}
                  </p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareItemModal;
