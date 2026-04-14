import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles, Plus, Edit3, Eye, Clock, MapPin, BarChart3, CalendarDays, Flame, Zap, Loader2, AlertCircle, CheckCircle, XCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { FEATURES } from '@/config/permissionConfig';
import { usePermissions } from '@/contexts/PermissionsContext';
import AvailabilityManager from './AvailabilityManager';
import ritualService, { RitualTypeLookup } from '@/api/ritualService';
import locationService, { LocationLookupItem } from '@/api/locationService';
import heritageService, { HGServiceMapping } from '@/api/heritageService';
import { toast } from '@/hooks/use-toast';

const MIUIServices = () => {
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [isEditServiceOpen, setIsEditServiceOpen] = useState(false);
  const [isAvailabilityOpen, setIsAvailabilityOpen] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [selectedServiceName, setSelectedServiceName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newServiceAvailable, setNewServiceAvailable] = useState(true);
  const [newServiceBasePrice, setNewServiceBasePrice] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('');
  const [newServiceDescription, setNewServiceDescription] = useState('');
  const [newServiceLocation, setNewServiceLocation] = useState('');

  // API data state
  const [ritualTypes, setRitualTypes] = useState<RitualTypeLookup[]>([]);
  const [isLoadingRitualTypes, setIsLoadingRitualTypes] = useState(false);
  const [locations, setLocations] = useState<LocationLookupItem[]>([]);
  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serviceMappings, setServiceMappings] = useState<HGServiceMapping[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const pageSize = 10;

  // Check permissions for Add-On Services and Add-On Service Mapping
  const { hasFeatureAccess } = usePermissions();
  const canManageServices = hasFeatureAccess(FEATURES.ADD_ON_SERVICES) || hasFeatureAccess(FEATURES.ADD_ON_SERVICE_MAPPING);

  const fetchServiceMappings = async (page: number = 0) => {
    setIsLoadingServices(true);
    try {
      const response = await heritageService.getServiceMappings(page, pageSize);
      if (response.status === 'SUCCESS' && response.data) {
        setServiceMappings(response.data.data || []);
        if (response.data.pagination) {
          setCurrentPage(response.data.pagination.page);
          setTotalPages(response.data.pagination.totalPages);
          setTotalItems(response.data.pagination.totalItems);
          setHasNext(response.data.pagination.hasNext);
          setHasPrevious(response.data.pagination.hasPrevious);
        }
      }
    } catch (error) {
      console.error('Error fetching service mappings:', error);
    } finally {
      setIsLoadingServices(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    fetchServiceMappings(newPage);
  };

  useEffect(() => {
    const fetchRitualTypes = async () => {
      setIsLoadingRitualTypes(true);
      try {
        const response = await ritualService.getRitualTypesLookup();
        if (response.status === 'SUCCESS' && response.data) {
          setRitualTypes(response.data.filter(r => r.isActive));
        }
      } catch (error) {
        console.error('Error fetching ritual types:', error);
      } finally {
        setIsLoadingRitualTypes(false);
      }
    };

    const fetchLocations = async () => {
      setIsLoadingLocations(true);
      try {
        const response = await locationService.lookupLocations();
        if (response.status === 'SUCCESS' && response.data) {
          setLocations(response.data);
        }
      } catch (error) {
        console.error('Error fetching locations:', error);
      } finally {
        setIsLoadingLocations(false);
      }
    };

    fetchRitualTypes();
    fetchLocations();
    fetchServiceMappings();
  }, []);

  // Get unique categories from ritual types
  const categoryOptions = React.useMemo(() => {
    const uniqueCategories = [...new Set(ritualTypes.map(r => r.categoryName))];
    return uniqueCategories.map(cat => ({
      value: cat.toLowerCase().replace(/\s+/g, '-'),
      label: cat,
    }));
  }, [ritualTypes]);

  // Get service options filtered by selected category
  const serviceNameOptions = React.useMemo(() => {
    let filtered = ritualTypes;
    if (selectedCategory) {
      const categoryLabel = categoryOptions.find(c => c.value === selectedCategory)?.label;
      if (categoryLabel) {
        filtered = ritualTypes.filter(r => r.categoryName === categoryLabel);
      }
    }
    return filtered.map(r => ({
      value: r.id,
      label: r.name,
      baseCost: r.baseCost,
      durationHours: r.durationHours,
      categoryName: r.categoryName,
    }));
  }, [ritualTypes, selectedCategory, categoryOptions]);

  // Get location options from API
  const locationOptions = React.useMemo(() => {
    return locations.map(loc => ({
      value: loc.id,
      label: loc.name,
      district: loc.districtName,
      state: loc.stateName,
    }));
  }, [locations]);

  const approvedServices = useMemo(() =>
    serviceMappings.filter(s => s.status === 'APPROVED'), [serviceMappings]);
  const pendingRequests = useMemo(() =>
    serviceMappings.filter(s => s.status === 'PENDING'), [serviceMappings]);
  const rejectedRequests = useMemo(() =>
    serviceMappings.filter(s => s.status === 'REJECTED'), [serviceMappings]);

  const activeServices = approvedServices.filter(s => s.isAvailable).length;

  const handleServiceNameChange = (value: string) => {
    setSelectedServiceName(value);
    const selected = serviceNameOptions.find(s => s.value === value);
    if (selected) {
      // Auto-fill base price and duration from API data
      setNewServiceBasePrice(selected.baseCost.toString());
      setNewServicePrice(selected.baseCost.toString());
      setNewServiceDuration(`${selected.durationHours} hour${selected.durationHours > 1 ? 's' : ''}`);
      // Auto-select category if not already selected
      if (!selectedCategory) {
        const categoryValue = selected.categoryName.toLowerCase().replace(/\s+/g, '-');
        setSelectedCategory(categoryValue);
      }
    }
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    // Reset service selection when category changes
    setSelectedServiceName('');
    setNewServiceBasePrice('');
    setNewServicePrice('');
    setNewServiceDuration('');
    setNewServiceDescription('');
  };

  const resetAddServiceForm = () => {
    setSelectedServiceName('');
    setSelectedCategory('');
    setNewServiceBasePrice('');
    setNewServicePrice('');
    setNewServiceDuration('');
    setNewServiceDescription('');
    setNewServiceLocation('');
    setNewServiceAvailable(true);
  };

  const handleSubmitRequest = async () => {
    setIsConfirmDialogOpen(false);
    setIsSubmitting(true);

    try {
      const selectedService = serviceNameOptions.find(s => s.value === selectedServiceName);
      const serviceName = selectedService?.label || 'HG Ritual Mapping Request';
      const durationMatch = newServiceDuration.match(/(\d+)/);
      const durationValue = durationMatch ? durationMatch[1] : '1';

      const payload = {
        locationId: newServiceLocation,
        ritualTypeId: selectedServiceName,
        name: serviceName,
        description: newServiceDescription || `Request to map heritage guide to ${serviceName}`,
        requestedPrice: parseFloat(newServicePrice) || 0,
        duration: durationValue,
      };

      const response = await heritageService.requestNewService(payload);

      if (response.success) {
        toast({
          title: 'Request Submitted',
          description: `Your service request for "${serviceName}" has been submitted successfully and is pending approval.`,
        });
        setIsAddServiceOpen(false);
        resetAddServiceForm();
        fetchServiceMappings();
      } else {
        toast({
          title: 'Request Failed',
          description: response.message || 'Failed to submit service request. Please try again.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error submitting service request:', error);
      toast({
        title: 'Error',
        description: 'An unexpected error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const ServiceCard = ({ service }: { service: HGServiceMapping }) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-[hsl(var(--accent))]" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{service.ritualTypeName}</h4>
            <p className="text-xs text-gray-500">{service.locationName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2.5 py-1 rounded-md font-medium ${
            service.isAvailable
              ? 'bg-[hsl(var(--accent))] text-white'
              : 'bg-gray-100 text-gray-500'
          }`}>
            {service.isAvailable ? 'Available' : 'Unavailable'}
          </span>
        </div>
      </div>

      {service.description && (
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{service.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-gray-400" />
          <span>{service.locationName}</span>
        </div>
        {service.approvalDate && (
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-gray-400" />
            <span>Approved {new Date(service.approvalDate).toLocaleDateString()}</span>
          </div>
        )}
      </div>

      {service.requestedPrice && (
        <div className="text-xl font-bold text-[hsl(var(--accent))] mb-4">
          ₹{service.requestedPrice.toLocaleString()}
        </div>
      )}

      <div className="flex gap-3">
        {canManageServices && (
          <Button
            variant="outline"
            onClick={() => setIsEditServiceOpen(true)}
            className="flex-1 h-10 rounded-full text-sm font-medium border-gray-200 text-[hsl(var(--accent))] hover:bg-orange-50 hover:border-[hsl(var(--accent))]"
          >
            <Edit3 className="h-4 w-4 mr-2" />
            Edit
          </Button>
        )}
        <Button
          variant="outline"
          className="flex-1 h-10 rounded-full text-sm font-medium border-gray-200 text-[hsl(var(--accent))] hover:bg-orange-50 hover:border-[hsl(var(--accent))]"
        >
          <Eye className="h-4 w-4 mr-2" />
          Bookings
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-[hsl(var(--accent))]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Ritual Services</h2>
            <p className="text-sm text-gray-500">Manage your ritual services and pricing</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setIsAvailabilityOpen(true)}
            className="rounded-full h-10 px-5 text-sm font-medium border-gray-200 text-[hsl(var(--accent))] hover:bg-orange-50 hover:border-[hsl(var(--accent))]"
          >
            <CalendarDays className="h-4 w-4 mr-2" />
            Availability
          </Button>
          {canManageServices && (
            <Button
              onClick={() => setIsAddServiceOpen(true)}
              className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-10 px-6 text-sm font-medium shadow-sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Request New Service
            </Button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Service Cards Grid */}
        <div className="flex-1 lg:flex-[2.5]">
          {isLoadingServices ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[hsl(var(--accent))]" />
              <span className="ml-3 text-gray-500">Loading services...</span>
            </div>
          ) : approvedServices.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {approvedServices.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                  <p className="text-sm text-gray-500">
                    Showing {currentPage * pageSize + 1} - {Math.min((currentPage + 1) * pageSize, totalItems)} of {totalItems}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={!hasPrevious || isLoadingServices}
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
                      disabled={!hasNext || isLoadingServices}
                      className="h-9 px-3"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
              <Sparkles className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <h4 className="font-semibold text-gray-700 mb-1">No Approved Services</h4>
              <p className="text-sm text-gray-500">Request a new service to get started</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:w-[280px] space-y-5">
          {/* Overview */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-5 w-5 text-[hsl(var(--accent))]" />
              <h3 className="font-semibold text-gray-900">Overview</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Total Services</span>
                <span className="text-sm font-bold text-[hsl(var(--accent))]">{totalItems}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-sm text-gray-500">Approved</span>
                <span className="text-sm font-bold text-[hsl(var(--accent))]">{approvedServices.length}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-500">Pending</span>
                <span className="text-sm font-bold text-amber-600">{pendingRequests.length}</span>
              </div>
            </div>
          </div>

          {/* Most Booked */}
          {/* <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-5 w-5 text-[hsl(var(--accent))]" />
              <h3 className="font-semibold text-gray-900">Most Booked</h3>
            </div>
            <div className="space-y-3">
              {sortedByBookings.slice(0, 3).map((service, index) => (
                <div key={service.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-gray-900">{service.name}</p>
                    <p className="text-xs text-gray-500">{service.bookings} bookings</p>
                  </div>
                  <span className="text-xs font-bold w-7 h-7 flex items-center justify-center rounded-lg bg-[hsl(var(--accent))] text-white">
                    {index + 1}
                  </span>
                </div>
              ))}
            </div>
          </div> */}

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="h-5 w-5 text-[hsl(var(--accent))]" />
              <h3 className="font-semibold text-gray-900">Quick Actions</h3>
            </div>
            <div className="space-y-2">
              <button className="w-full flex items-center gap-3 text-sm text-gray-700 hover:text-[hsl(var(--accent))] p-2.5 rounded-lg hover:bg-orange-50 transition-colors">
                <Flame className="h-4 w-4" />
                Add New Ritual
              </button>
              <button className="w-full flex items-center gap-3 text-sm text-gray-700 hover:text-[hsl(var(--accent))] p-2.5 rounded-lg hover:bg-orange-50 transition-colors">
                <MapPin className="h-4 w-4" />
                Service Locations
              </button>
              <button className="w-full flex items-center gap-3 text-sm text-gray-700 hover:text-[hsl(var(--accent))] p-2.5 rounded-lg hover:bg-orange-50 transition-colors">
                <CalendarDays className="h-4 w-4" />
                Manage Availability
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pending & Rejected Requests Section */}
      {canManageServices && (pendingRequests.length > 0 || rejectedRequests.length > 0) && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <Tabs defaultValue="pending" className="w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Service Requests</h3>
              <TabsList className="bg-gray-100 rounded-full p-1">
                <TabsTrigger value="pending" className="rounded-full px-4 text-sm data-[state=active]:bg-white">
                  <Clock className="h-4 w-4 mr-1.5" />
                  Pending
                  <Badge className="ml-1.5 bg-amber-100 text-amber-700 border-0 text-xs">{pendingRequests.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="rejected" className="rounded-full px-4 text-sm data-[state=active]:bg-white">
                  <XCircle className="h-4 w-4 mr-1.5" />
                  Rejected
                  <Badge className="ml-1.5 bg-red-100 text-red-700 border-0 text-xs">{rejectedRequests.length}</Badge>
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Pending Requests Tab */}
            <TabsContent value="pending" className="mt-0">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 mb-4">
                <Clock className="h-5 w-5 text-amber-600" />
                <p className="text-sm text-amber-800">
                  These service requests are awaiting admin approval. You will be notified once they are reviewed.
                </p>
              </div>

              {pendingRequests.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pendingRequests.map((request) => (
                    <div key={request.id} className="bg-amber-50/50 rounded-xl border border-amber-200 p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                            <Sparkles className="h-4 w-4 text-amber-600" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{request.ritualTypeName}</h4>
                            <p className="text-xs text-gray-500">{request.locationName}</p>
                          </div>
                        </div>
                        <Badge className="bg-amber-100 text-amber-700 border-amber-300">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      </div>
                      {request.description && (
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{request.description}</p>
                      )}
                      <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-3">
                        {request.requestedPrice && (
                          <span className="px-2 py-1 bg-white rounded-md border">₹{request.requestedPrice}</span>
                        )}
                        <span className="px-2 py-1 bg-white rounded-md border">{request.locationName}</span>
                        {request.createdAt && (
                          <span className="px-2 py-1 bg-white rounded-md border">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2 pt-3 border-t border-amber-200">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 rounded-full text-xs border-amber-300 text-amber-700 hover:bg-amber-100"
                        >
                          <Edit3 className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full text-xs text-red-600 border-red-200 hover:bg-red-50"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                  <h4 className="font-semibold text-gray-900">No Pending Requests</h4>
                  <p className="text-sm text-gray-500">All your service requests have been processed.</p>
                </div>
              )}
            </TabsContent>

            {/* Rejected Requests Tab */}
            <TabsContent value="rejected" className="mt-0">
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 mb-4">
                <XCircle className="h-5 w-5 text-red-600" />
                <p className="text-sm text-red-800">
                  These service requests were not approved. You can edit and resubmit them for review.
                </p>
              </div>

              {rejectedRequests.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {rejectedRequests.map((request) => (
                    <div key={request.id} className="bg-red-50/50 rounded-xl border border-red-200 p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                            <Sparkles className="h-4 w-4 text-red-600" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{request.ritualTypeName}</h4>
                            <p className="text-xs text-gray-500">{request.locationName}</p>
                          </div>
                        </div>
                        <Badge className="bg-red-100 text-red-700 border-red-300">
                          <XCircle className="h-3 w-3 mr-1" />
                          Rejected
                        </Badge>
                      </div>
                      {request.description && (
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{request.description}</p>
                      )}
                      <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-3">
                        {request.requestedPrice && (
                          <span className="px-2 py-1 bg-white rounded-md border">₹{request.requestedPrice}</span>
                        )}
                        <span className="px-2 py-1 bg-white rounded-md border">{request.locationName}</span>
                      </div>
                      {request.rejectionReason && (
                        <div className="p-2.5 bg-red-100 rounded-lg mb-3">
                          <p className="text-xs text-red-700">
                            <strong>Reason:</strong> {request.rejectionReason}
                          </p>
                        </div>
                      )}
                      <div className="flex gap-2 pt-3 border-t border-red-200">
                        <Button
                          size="sm"
                          className="flex-1 rounded-full text-xs bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90"
                        >
                          <Edit3 className="h-3 w-3 mr-1" />
                          Edit & Resubmit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full text-xs text-red-600 border-red-200 hover:bg-red-50"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                  <h4 className="font-semibold text-gray-900">No Rejected Requests</h4>
                  <p className="text-sm text-gray-500">Great! None of your service requests have been rejected.</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Add Service Modal */}
      <Dialog open={isAddServiceOpen} onOpenChange={(open) => {
        setIsAddServiceOpen(open);
        if (!open) resetAddServiceForm();
      }}>
        <DialogContent className="max-w-xl rounded-2xl p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-gray-100">
            <DialogTitle className="text-lg font-bold text-gray-900">Request New Service</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
            {(isLoadingRitualTypes || isLoadingLocations) ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-[hsl(var(--accent))]" />
                <span className="ml-2 text-sm text-gray-500">Loading services...</span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Category</Label>
                    <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                      <SelectTrigger className="h-11 rounded-xl border-gray-200 focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {categoryOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value} className="rounded-lg">
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Service Name</Label>
                    <Select value={selectedServiceName} onValueChange={handleServiceNameChange}>
                      <SelectTrigger className="h-11 rounded-xl border-gray-200 focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]">
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl max-h-[200px]">
                        {serviceNameOptions.length === 0 ? (
                          <div className="px-3 py-2 text-sm text-gray-500">
                            {selectedCategory ? 'No services in this category' : 'Select a category first'}
                          </div>
                        ) : (
                          serviceNameOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value} className="rounded-lg">
                              {option.label}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Description</Label>
                  <Textarea
                    value={newServiceDescription}
                    onChange={(e) => setNewServiceDescription(e.target.value)}
                    placeholder="Describe the service..."
                    className="text-sm rounded-xl border-gray-200 min-h-[100px] resize-none focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]"
                  />
                </div>

                {/* Base Price Reference */}
                {newServiceBasePrice && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 mb-0.5">Base Price (Reference)</p>
                      <p className="text-lg font-bold text-gray-900">₹{parseInt(newServiceBasePrice).toLocaleString()}</p>
                    </div>
                    <div className="text-xs text-gray-400 max-w-[140px] text-right">
                      You can set your own price below
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Your Price (₹)</Label>
                    <Input
                      type="number"
                      value={newServicePrice}
                      onChange={(e) => setNewServicePrice(e.target.value)}
                      placeholder="2500"
                      className="h-11 rounded-xl border-gray-200 focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Duration</Label>
                    <Input
                      value={newServiceDuration}
                      onChange={(e) => setNewServiceDuration(e.target.value)}
                      placeholder="2 hours"
                      className="h-11 rounded-xl border-gray-200 focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Location</Label>
                    <Select value={newServiceLocation} onValueChange={setNewServiceLocation}>
                      <SelectTrigger className="h-11 rounded-xl border-gray-200 focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl max-h-[200px]">
                        {locationOptions.length === 0 ? (
                          <div className="px-3 py-2 text-sm text-gray-500">No locations available</div>
                        ) : (
                          locationOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value} className="rounded-lg">
                              <div className="flex flex-col">
                                <span>{option.label}</span>
                                {(option.district || option.state) && (
                                  <span className="text-xs text-gray-500">
                                    {[option.district, option.state].filter(Boolean).join(', ')}
                                  </span>
                                )}
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-3 py-2 bg-gray-50 rounded-xl px-4">
                  <Switch
                    checked={newServiceAvailable}
                    onCheckedChange={setNewServiceAvailable}
                    className="data-[state=checked]:bg-[hsl(var(--accent))]"
                  />
                  <Label className="text-sm text-gray-700">Available for booking</Label>
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
            <Button
              variant="outline"
              onClick={() => {
                setIsAddServiceOpen(false);
                resetAddServiceForm();
              }}
              className="rounded-full h-10 px-6 text-sm font-medium border-gray-200 text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Button>
            <Button
              onClick={() => setIsConfirmDialogOpen(true)}
              disabled={!selectedServiceName || !selectedCategory || !newServiceLocation || isSubmitting}
              className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-10 px-6 text-sm font-medium disabled:opacity-50"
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
        </DialogContent>
      </Dialog>

      {/* Confirmation Alert Dialog */}
      <AlertDialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-amber-600" />
              </div>
              <AlertDialogTitle className="text-lg font-bold text-gray-900">Confirm Submission</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-sm text-gray-600">
              Your service request will be reviewed by our admin team. Once approved, it will be visible on the platform and available for bookings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel disabled={isSubmitting} className="rounded-full h-10 px-6 text-sm font-medium border-gray-200">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSubmitRequest}
              disabled={isSubmitting}
              className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-10 px-6 text-sm font-medium disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Yes, Submit Request'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Service Modal */}
      <Dialog open={isEditServiceOpen} onOpenChange={setIsEditServiceOpen}>
        <DialogContent className="max-w-xl rounded-2xl p-0 overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-gray-100">
            <DialogTitle className="text-lg font-bold text-gray-900">Edit Service</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
            {(isLoadingRitualTypes || isLoadingLocations) ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-[hsl(var(--accent))]" />
                <span className="ml-2 text-sm text-gray-500">Loading services...</span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Category</Label>
                    <Select defaultValue={categoryOptions[0]?.value}>
                      <SelectTrigger className="h-11 rounded-xl border-gray-200 focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {categoryOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value} className="rounded-lg">
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Service Name</Label>
                    <Select defaultValue={serviceNameOptions[0]?.value}>
                      <SelectTrigger className="h-11 rounded-xl border-gray-200 focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl max-h-[200px]">
                        {serviceNameOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value} className="rounded-lg">
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Description</Label>
                  <Textarea
                    defaultValue="Complete Shraddh ceremony with Vedic rituals"
                    className="text-sm rounded-xl border-gray-200 min-h-[100px] resize-none focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Price (₹)</Label>
                    <Input type="number" defaultValue="2500" className="h-11 rounded-xl border-gray-200 focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Duration</Label>
                    <Input defaultValue="2-3 hours" className="h-11 rounded-xl border-gray-200 focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Location</Label>
                    <Select defaultValue={locationOptions[0]?.value}>
                      <SelectTrigger className="h-11 rounded-xl border-gray-200 focus:border-[hsl(var(--accent))] focus:ring-1 focus:ring-[hsl(var(--accent))]">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl max-h-[200px]">
                        {locationOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value} className="rounded-lg">
                            <div className="flex flex-col">
                              <span>{option.label}</span>
                              {(option.district || option.state) && (
                                <span className="text-xs text-gray-500">
                                  {[option.district, option.state].filter(Boolean).join(', ')}
                                </span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-3 py-2 bg-gray-50 rounded-xl px-4">
                  <Switch
                    defaultChecked={true}
                    className="data-[state=checked]:bg-[hsl(var(--accent))]"
                  />
                  <Label className="text-sm text-gray-700">Available for booking</Label>
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
            <Button
              variant="outline"
              onClick={() => setIsEditServiceOpen(false)}
              className="rounded-full h-10 px-6 text-sm font-medium border-gray-200 text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Button>
            <Button
              onClick={() => setIsEditServiceOpen(false)}
              className="bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]/90 text-white rounded-full h-10 px-6 text-sm font-medium"
            >
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Availability Manager */}
      <AvailabilityManager
        isOpen={isAvailabilityOpen}
        onClose={() => setIsAvailabilityOpen(false)}
      />
    </div>
  );
};

export default MIUIServices;
