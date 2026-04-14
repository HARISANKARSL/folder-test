import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Phone, MessageCircle, Mail, Copy } from 'lucide-react';
import { SPBooking } from '@/types/service';
import { toast } from '@/hooks/use-toast';

interface SPContactCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: SPBooking | null;
}

const SPContactCustomerModal: React.FC<SPContactCustomerModalProps> = ({
  isOpen,
  onClose,
  booking
}) => {
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('');

  if (!booking) return null;

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(booking.phone);
    toast({
      title: "Phone number copied",
      description: "The customer's phone number has been copied to clipboard."
    });
  };

  const handleSendMessage = () => {
    // In a real app, this would send the message via WhatsApp, SMS, or email
    toast({
      title: "Message sent",
      description: `Your message has been sent to ${booking.yajmanName}.`
    });
    onClose();
    setMessage('');
    setSubject('');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <MessageCircle className="h-5 w-5" />
            Contact Customer
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Customer Info */}
          <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
            <Avatar>
              <AvatarFallback>
                {booking.yajmanName.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="font-semibold">{booking.yajmanName}</h3>
              <p className="text-sm text-muted-foreground">{booking.service}</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(booking.ritualDate)}
              </p>
            </div>
            <Badge variant="outline">{booking.status}</Badge>
          </div>

          {/* Contact Options */}
          <div className="grid gap-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label className="text-sm font-medium">Phone</Label>
                  <p className="text-sm text-muted-foreground">{booking.phone}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={handleCopyPhone}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button size="sm" asChild>
                  <a href={`tel:${booking.phone}`}>Call</a>
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <MessageCircle className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label className="text-sm font-medium">WhatsApp</Label>
                  <p className="text-sm text-muted-foreground">Send instant message</p>
                </div>
              </div>
              <Button size="sm" variant="outline" asChild>
                <a 
                  href={`https://wa.me/91${booking.phone.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Message
                </a>
              </Button>
            </div>
          </div>

          {/* Quick Message */}
          <div className="space-y-3">
            <Label htmlFor="subject">Message Subject</Label>
            <Input
              id="subject"
              placeholder="Regarding your booking..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />

            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder="Type your message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                onClick={handleSendMessage}
                disabled={!message.trim()}
              >
                <Mail className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SPContactCustomerModal;