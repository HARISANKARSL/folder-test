import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AlertCircle, Loader2 } from 'lucide-react';
import type { SPService } from '@/types/service';
import serviceProviderService from '@/api/serviceProviderService';
import ritualService, { AddonType } from '@/api/ritualService';
import locationService, { LocationLookupItem } from '@/api/locationService';
import { toast } from '@/hooks/use-toast';

interface SPAddServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (serviceData: Partial<SPService>) => void;
  onServiceCreated?: () => void;
  editingService?: SPService | null;
}

const SPAddServiceModal: React.FC<SPAddServiceModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  onServiceCreated,
  editingService
}) => {
  const [formData, setFormData] = useState({
    addonTypeId: '',
    description: '',
    price: '',
    locationId: '',
  });

  const [addonTypes, setAddonTypes] = useState<AddonType[]>([]);
  const [locations, setLocations] = useState<LocationLookupItem[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchDropdownData();
    }
  }, [isOpen]);

  const fetchDropdownData = async () => {
    setIsLoadingData(true);
    try {
      const [addonResponse, locationResponse] = await Promise.all([
        ritualService.getAddonTypes(),
        locationService.lookupLocations()
      ]);

      if (addonResponse.status === 'SUCCESS' && addonResponse.data) {
        setAddonTypes(addonResponse.data.filter(a => a.isActive));
      }
      if (locationResponse.status === 'SUCCESS' && locationResponse.data) {
        setLocations(locationResponse.data);
      }
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const selectedAddon = addonTypes.find(a => a.id === formData.addonTypeId);
      const addonName = selectedAddon?.name || 'HSP Addon Mapping Request';

      const payload = {
        locationId: formData.locationId,
        addonTypeId: formData.addonTypeId,
        name: addonName,
        description: formData.description || `Request to map service provider to ${addonName}`,
        requestedPrice: parseFloat(formData.price) || 0,
      };

      const response = await serviceProviderService.requestAddonService(payload);

      if (response.success) {
        toast({
          title: 'Request Submitted',
          description: `Your addon service request for "${addonName}" has been submitted successfully.`,
        });
        handleClose();
        onServiceCreated?.();
      } else {
        toast({
          title: 'Request Failed',
          description: response.message || 'Failed to submit service request. Please try again.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error submitting addon request:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      addonTypeId: '',
      description: '',
      price: '',
      locationId: '',
    });
    onClose();
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {editingService ? 'Edit Service Request' : 'Request New Service'}
          </DialogTitle>
          {!editingService && (
            <DialogDescription className="text-sm text-muted-foreground">
              Submit a service request for admin approval
            </DialogDescription>
          )}
        </DialogHeader>

        {/* Admin Approval Notice */}
        {!editingService && (
          <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-amber-800">Approval Required</p>
              <p className="text-amber-700 mt-0.5">
                Your service request will be reviewed by our admin team. Once approved, it will be visible on the platform and available for bookings.
              </p>
            </div>
          </div>
        )}

        {isLoadingData ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-[#468b78]" />
            <span className="ml-2 text-sm text-gray-500">Loading...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="addonType">Addon Service Type</Label>
                <Select value={formData.addonTypeId} onValueChange={(value) => updateFormData('addonTypeId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select addon type" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[200px]">
                    {addonTypes.map((addon) => (
                      <SelectItem key={addon.id} value={addon.id}>
                        {addon.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Select value={formData.locationId} onValueChange={(value) => updateFormData('locationId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[200px]">
                    {locations.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        {loc.name}
                        {loc.districtName && <span className="text-xs text-gray-500 ml-1">({loc.districtName})</span>}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => updateFormData('description', e.target.value)}
                placeholder="Describe your service and what makes it special..."
                className="min-h-[100px]"
              />
            </div>

            <div>
              <Label htmlFor="price">Price (₹)</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => updateFormData('price', e.target.value)}
                placeholder="Enter your requested price"
                required
              />
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting} className="sm:w-auto">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!formData.addonTypeId || !formData.locationId || !formData.price || isSubmitting}
                className="sm:w-auto bg-[#468b78] hover:bg-[#468b78]/90"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  editingService ? 'Update Request' : 'Submit Request'
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default SPAddServiceModal;