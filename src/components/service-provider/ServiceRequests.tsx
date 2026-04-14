import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  Inbox,
  AlertCircle,
  Plus,
  Loader2,
  Package,
  IndianRupee,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import ritualService, { AddonType } from '@/api/ritualService';
import locationService, { LocationLookupItem } from '@/api/locationService';
import serviceProviderService, { HSPAddonMapping } from '@/api/serviceProviderService';
import { toast } from '@/hooks/use-toast';

const ServiceRequests: React.FC = () => {
  const [addonMappings, setAddonMappings] = useState<HSPAddonMapping[]>([]);
  const [isLoadingMappings, setIsLoadingMappings] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const pageSize = 10;

  const [isAddAddonServiceOpen, setIsAddAddonServiceOpen] = useState(false);
  const [addonTypes, setAddonTypes] = useState<AddonType[]>([]);
  const [locations, setLocations] = useState<LocationLookupItem[]>([]);
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    addonTypeId: '',
    locationId: '',
    description: '',
    price: '',
  });

  const fetchAddonMappings = async (page: number = 0) => {
    setIsLoadingMappings(true);
    try {
      const response = await serviceProviderService.getAddonMappings(page, pageSize);
      if (response.success && response.data) {
        setAddonMappings(response.data.data || []);
        if (response.data.pagination) {
          setCurrentPage(response.data.pagination.page);
          setTotalPages(response.data.pagination.totalPages);
          setTotalItems(response.data.pagination.totalItems);
          setHasNext(response.data.pagination.hasNext);
          setHasPrevious(response.data.pagination.hasPrevious);
        }
      }
    } catch (error) {
      console.error('Error fetching addon mappings:', error);
    } finally {
      setIsLoadingMappings(false);
    }
  };

  const fetchDropdownData = async () => {
    setIsLoadingDropdowns(true);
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
      setIsLoadingDropdowns(false);
    }
  };

  useEffect(() => {
    fetchAddonMappings();
  }, []);

  useEffect(() => {
    if (isAddAddonServiceOpen) {
      fetchDropdownData();
    }
  }, [isAddAddonServiceOpen]);

  const handlePageChange = (newPage: number) => {
    fetchAddonMappings(newPage);
  };

  const resetForm = () => {
    setFormData({ addonTypeId: '', locationId: '', description: '', price: '' });
  };

  const handleSubmitAddonRequest = async (e: React.FormEvent) => {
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
        setIsAddAddonServiceOpen(false);
        resetForm();
        fetchAddonMappings();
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

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const filteredMappings = useMemo(() => {
    let filtered = [...addonMappings];

    if (searchTerm) {
      filtered = filtered.filter(m =>
        m.addonTypeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.locationName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(m => m.status === statusFilter.toUpperCase());
    }

    return filtered;
  }, [addonMappings, searchTerm, statusFilter]);

  const pendingCount = addonMappings.filter(m => m.status === 'PENDING').length;
  const approvedCount = addonMappings.filter(m => m.status === 'APPROVED').length;
  const rejectedCount = addonMappings.filter(m => m.status === 'REJECTED').length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Pending</Badge>;
      case 'APPROVED':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Approved</Badge>;
      case 'REJECTED':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Service Requests</h1>
          <p className="text-muted-foreground mt-1">
            Manage your add-on service requests
          </p>
        </div>
        <Button
          onClick={() => setIsAddAddonServiceOpen(true)}
          className="bg-[#468b78] hover:bg-[#468b78]/90 text-white rounded-full h-10 px-6 text-sm font-medium shadow-sm"
        >
          <Plus className="h-4 w-4 mr-2" />
          Request Add-on Service
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-yellow-50 to-white border-yellow-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{pendingCount}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{approvedCount}</p>
                <p className="text-xs text-muted-foreground">Approved</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-white border-red-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <XCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{rejectedCount}</p>
                <p className="text-xs text-muted-foreground">Rejected</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="border-b border-gray-100 pb-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <CardTitle className="text-lg font-semibold">All Requests</CardTitle>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search requests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full sm:w-64"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isLoadingMappings ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-[#468b78]" />
              <span className="ml-3 text-gray-500">Loading...</span>
            </div>
          ) : filteredMappings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Inbox className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No requests found</h3>
              <p className="text-muted-foreground text-center max-w-sm">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try adjusting your search or filter criteria'
                  : 'Click "Request Add-on Service" to create your first request'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredMappings.map((mapping) => (
                <div
                  key={mapping.id}
                  className="p-4 lg:p-6 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{mapping.addonTypeName}</h3>
                        {getStatusBadge(mapping.status)}
                        {mapping.isAvailable && (
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Available</Badge>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4 flex-shrink-0" />
                          <span className="truncate">{mapping.locationName}</span>
                        </div>
                        {mapping.requestedPrice && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <IndianRupee className="h-4 w-4 flex-shrink-0" />
                            <span className="font-semibold text-[#468b78]">₹{mapping.requestedPrice.toLocaleString()}</span>
                          </div>
                        )}
                        {mapping.createdAt && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="h-4 w-4 flex-shrink-0" />
                            <span>Created: {formatDate(mapping.createdAt)}</span>
                          </div>
                        )}
                      </div>

                      {mapping.description && (
                        <p className="text-sm text-gray-600 mt-2 line-clamp-2">{mapping.description}</p>
                      )}

                      {mapping.rejectionReason && (
                        <p className="text-sm bg-red-50 p-2 rounded-lg mt-3 text-red-600">
                          <span className="font-medium">Rejection Reason:</span> {mapping.rejectionReason}
                        </p>
                      )}

                      {mapping.approvalDate && (
                        <p className="text-xs text-green-600 mt-2">
                          Approved on: {formatDate(mapping.approvalDate)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Showing {currentPage * pageSize + 1} - {Math.min((currentPage + 1) * pageSize, totalItems)} of {totalItems}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={!hasPrevious || isLoadingMappings}
              className="h-9 px-3"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <span className="text-sm text-gray-600 px-3">
              Page {currentPage + 1} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={!hasNext || isLoadingMappings}
              className="h-9 px-3"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      <Dialog open={isAddAddonServiceOpen} onOpenChange={(open) => {
        setIsAddAddonServiceOpen(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-[#468b78]" />
              Request Add-on Service
            </DialogTitle>
          </DialogHeader>

          <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-amber-800">Approval Required</p>
              <p className="text-amber-700 mt-0.5">
                Your service request will be reviewed by our admin team. Once approved, it will be visible on the platform.
              </p>
            </div>
          </div>

          {isLoadingDropdowns ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-[#468b78]" />
              <span className="ml-2 text-sm text-gray-500">Loading...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmitAddonRequest} className="space-y-4">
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
                  placeholder="Describe your service..."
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

              <div className="flex flex-col sm:flex-row justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddAddonServiceOpen(false);
                    resetForm();
                  }}
                  disabled={isSubmitting}
                  className="sm:w-auto"
                >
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
                    'Submit Request'
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ServiceRequests;
