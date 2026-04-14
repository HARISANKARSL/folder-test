import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Copy, Share2, Facebook, Instagram, Twitter, Mail, Link, QrCode, Users, Lock } from 'lucide-react';

interface ShareTreeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ShareTreeModal = ({ isOpen, onClose }: ShareTreeModalProps) => {
  const { toast } = useToast();
  const [shareCode, setShareCode] = useState('PURVAJ-TREE-2024-XYZ123');
  const [publicLink, setPublicLink] = useState('https://purvaj.com/tree/share/xyz123abc');
  const [isPublic, setIsPublic] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicLink);
    toast({
      title: "Link Copied!",
      description: "Share link has been copied to clipboard",
    });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(shareCode);
    toast({
      title: "Code Copied!",
      description: "Share code has been copied to clipboard",
    });
  };

  const handleSocialShare = (platform: string) => {
    const text = "Check out my family tree on Purvaj Family Roots Explorer! 🌳";
    const url = publicLink;
    
    let shareUrl = '';
    
    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'instagram':
        // Instagram doesn't support direct URL sharing, so we copy to clipboard
        navigator.clipboard.writeText(`${text} ${url}`);
        toast({
          title: "Content Copied!",
          description: "Share content copied for Instagram post",
        });
        return;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        break;
      case 'email':
        shareUrl = `mailto:?subject=${encodeURIComponent("My Family Tree")}&body=${encodeURIComponent(`${text}\n\n${url}`)}`;
        break;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank');
    }
  };

  const togglePublicAccess = () => {
    setIsPublic(!isPublic);
    toast({
      title: isPublic ? "Tree Made Private" : "Tree Made Public",
      description: isPublic ? "Only invited members can view your tree" : "Anyone with the link can view your tree",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            Share Your Family Tree
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="link" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="link">Share Link</TabsTrigger>
            <TabsTrigger value="social">Social Media</TabsTrigger>
            <TabsTrigger value="code">Secure Code</TabsTrigger>
          </TabsList>

          <TabsContent value="link" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Link className="w-5 h-5" />
                  Public Share Link
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <Button
                    variant={isPublic ? "default" : "outline"}
                    size="sm"
                    onClick={togglePublicAccess}
                    className="flex items-center gap-2"
                  >
                    {isPublic ? <Users className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    {isPublic ? "Public" : "Private"}
                  </Button>
                  <Badge variant={isPublic ? "default" : "secondary"}>
                    {isPublic ? "Anyone can view" : "Invite only"}
                  </Badge>
                </div>
                
                <div className="flex gap-2">
                  <Input
                    value={publicLink}
                    readOnly
                    className="flex-1"
                  />
                  <Button onClick={handleCopyLink} variant="outline">
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                
                <p className="text-sm text-muted-foreground">
                  Share this link with family members to let them view your family tree.
                  {!isPublic && " They'll need to request access first."}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Share on Social Media</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    onClick={() => handleSocialShare('facebook')}
                    className="flex items-center gap-2 h-12"
                  >
                    <Facebook className="w-5 h-5 text-blue-600" />
                    Facebook
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => handleSocialShare('instagram')}
                    className="flex items-center gap-2 h-12"
                  >
                    <Instagram className="w-5 h-5 text-pink-600" />
                    Instagram
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => handleSocialShare('twitter')}
                    className="flex items-center gap-2 h-12"
                  >
                    <Twitter className="w-5 h-5 text-blue-400" />
                    Twitter
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => handleSocialShare('email')}
                    className="flex items-center gap-2 h-12"
                  >
                    <Mail className="w-5 h-5 text-gray-600" />
                    Email
                  </Button>
                </div>
                
                <div className="mt-4 p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    💡 <strong>Tip:</strong> For Instagram, the content will be copied to your clipboard. 
                    Paste it in your Instagram post or story.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="code" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <QrCode className="w-5 h-5" />
                  Secure Share Code
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={shareCode}
                    readOnly
                    className="flex-1 font-mono text-center text-lg"
                  />
                  <Button onClick={handleCopyCode} variant="outline">
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="text-center p-4 bg-muted rounded-lg">
                  <QrCode className="w-24 h-24 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">QR Code placeholder</p>
                </div>
                
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>• Share this code with trusted family members</p>
                  <p>• Code expires in 30 days</p>
                  <p>• Recipients can enter the code to access your tree</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareTreeModal;