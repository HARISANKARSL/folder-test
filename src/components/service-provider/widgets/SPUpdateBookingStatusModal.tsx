import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Calendar, MapPin, Edit } from 'lucide-react';
import { SPBooking } from '@/types/service';
import { toast } from '@/hooks/use-toast';

interface SPUpdateBookingStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: SPBooking | null;
  onUpdateStatus: (bookingId: number, newStatus: string, notes?: string) => void;
}

const SPUpdateBookingStatusModal: React.FC<SPUpdateBookingStatusModalProps> = ({
  isOpen,
  onClose,
  booking,
  onUpdateStatus
}) => {
  const [newStatus, setNewStatus] = useState<string>('');
  const [notes, setNotes] = useState('');

  React.useEffect(() => {
    if (booking) {
      setNewStatus(booking.status);
      setNotes('');
    }
  }, [booking]);

  if (!booking) return null;

  const handleUpdateStatus = () => {
    if (!newStatus || newStatus === booking.status) {
      toast({
        title: "No changes made",
        description: "Please select a different status to update."
      });
      return;
    }

    onUpdateStatus(booking.id, newStatus, notes.trim() || undefined);
    toast({
      title: "Status updated",
      description: `Booking status has been updated to ${newStatus}.`
    });
    onClose();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const statusOptions = [
    { value: 'pending', label: 'Pending', color: 'outline' },
    { value: 'upcoming', label: 'Confirmed', color: 'default' },
    { value: 'completed', label: 'Completed', color: 'secondary' },
    { value: 'cancelled', label: 'Cancelled', color: 'destructive' }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Edit className="h-5 w-5" />
            Update Booking Status
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Booking Info */}
          <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
            <Avatar>
              <AvatarFallback>
                {booking.yajmanName.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="font-semibold">{booking.yajmanName}</h3>
              <p className="text-sm text-muted-foreground">{booking.service}</p>
              <div className="flex items-center gap-4 mt-1">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {formatDate(booking.ritualDate)}
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  {booking.location}
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Amount</p>
              <p className="font-semibold">₹{booking.amount.toLocaleString()}</p>
            </div>
          </div>

          {/* Current Status */}
          <div>
            <Label className="text-sm font-medium">Current Status</Label>
            <div className="mt-2">
              <Badge variant={
                booking.status === 'completed' ? 'secondary' :
                booking.status === 'cancelled' ? 'destructive' :
                booking.status === 'pending' ? 'outline' : 'default'
              }>
                {booking.status}
              </Badge>
            </div>
          </div>

          {/* New Status */}
          <div className="space-y-2">
            <Label htmlFor="status">Update Status</Label>
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Select new status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      <Badge variant={option.color as any} className="text-xs">
                        {option.label}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any notes about this status change..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateStatus}
              disabled={!newStatus || newStatus === booking.status}
            >
              Update Status
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SPUpdateBookingStatusModal;