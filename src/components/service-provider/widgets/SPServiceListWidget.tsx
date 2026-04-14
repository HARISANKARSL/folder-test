import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Edit, 
  Eye, 
  Clock, 
  MapPin, 
  IndianRupee,
  CheckCircle,
  XCircle,
  AlertCircle,
  Copy,
  Star,
  BarChart3
} from 'lucide-react';
import { MIUICard, MIUICardHeader, MIUICardContent, MIUICardActions, MIUIIconContainer } from '@/components/dashboard/MIUICard';
import ResponsiveGrid from '@/components/ui/ResponsiveGrid';
import type { SPService } from '@/types/service';
import { logUX } from '@/utils/spLayoutHelpers';

interface SPServiceListWidgetProps {
  className?: string;
}

const SPServiceListWidget: React.FC<SPServiceListWidgetProps> = ({ className }) => {
  const services: SPService[] = [
    {
      id: 1,
      title: "Riverside Stay Package",
      description: "Comfortable accommodation near Dashashwamedh Ghat with spiritual ambiance",
      category: "stay",
      price: 2500,
      location: "Dashashwamedh Ghat, Varanasi",
      status: "approved",
      visibility: true,
      bookings: 12,
      rating: 4.8
    },
    {
      id: 2,
      title: "Complete Puja Samagri Kit",
      description: "All essential items for various Hindu rituals and ceremonies",
      category: "samagri",
      price: 850,
      location: "Multiple Locations",
      status: "approved",
      visibility: true,
      bookings: 25,
      rating: 4.9
    },
    {
      id: 3,
      title: "Ghat Transportation Service",
      description: "Convenient transport between various ghats and temples",
      category: "travel",
      price: 300,
      location: "All Major Ghats",
      status: "pending",
      visibility: false,
      bookings: 0,
      rating: 0
    },
    {
      id: 4,
      title: "Traditional Prasad Meals",
      description: "Authentic vegetarian meals prepared following traditional methods",
      category: "food",
      price: 150,
      location: "Near Kashi Vishwanath",
      status: "approved",
      visibility: true,
      bookings: 18,
      rating: 4.7
    }
  ];

  const getStatusIcon = (status: SPService['status']) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'rejected':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: SPService['status']) => {
    switch (status) {
      case 'approved':
        return 'bg-success/10 text-success-foreground border-success/30';
      case 'pending':
        return 'bg-warning/10 text-warning-foreground border-warning/30';
      case 'rejected':
        return 'bg-destructive/10 text-destructive-foreground border-destructive/30';
      default:
        return 'bg-secondary/30 text-foreground border-border';
    }
  };

  const getStatusIconVariant = (status: SPService['status']) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'warning';
      default:
        return 'primary';
    }
  };

  const getCategoryLabel = (category: SPService['category']) => {
    switch (category) {
      case 'stay':
        return 'Accommodation';
      case 'food':
        return 'Food Services';
      case 'travel':
        return 'Transportation';
      case 'samagri':
        return 'Puja Samagri';
      default:
        return category;
    }
  };

  const duplicateService = (service: SPService) => {
    // Create a copy of the service with updated properties
    const duplicatedService: SPService = {
      ...service,
      id: Date.now(), // Generate new ID
      title: `${service.title} (Copy)`,
      status: 'pending',
      visibility: false,
      bookings: 0,
      rating: 0
    };
    
    // TODO: Add to services list via parent handler
    console.log('Duplicate service:', duplicatedService);
    logUX('sp_service_duplicate', { originalId: service.id, newTitle: duplicatedService.title });
  };

  const editService = (service: SPService) => {
    // TODO: Open edit modal via global modal system or parent handler
    console.log('Edit service:', service.id);
    logUX('sp_service_edit_open', { serviceId: service.id, title: service.title });
  };

  const previewService = (service: SPService) => {
    // TODO: Open preview modal
    console.log('Preview service:', service.id);
    logUX('sp_service_preview', { serviceId: service.id, title: service.title });
  };

  const toggleVisibility = (serviceId: number, visible: boolean) => {
    // TODO: Update service visibility via parent handler
    console.log('Toggle visibility:', serviceId, visible);
    logUX('sp_service_visibility_toggle', { serviceId, visible });
  };

  return (
    <div className={className}>
      <ResponsiveGrid cols={{ default: 1, lg: 2 }} gap="md">
        {services.map((service) => (
          <MIUICard key={service.id} variant="filled">
            <MIUICardHeader>
              <MIUIIconContainer variant={getStatusIconVariant(service.status)}>
                {getStatusIcon(service.status)}
              </MIUIIconContainer>
              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                  <h3 className="font-semibold text-base sm:text-lg truncate">{service.title}</h3>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="text-sm text-muted-foreground">Visibility</div>
                    <Switch 
                      checked={service.visibility} 
                      onCheckedChange={(checked) => toggleVisibility(service.id, checked)}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={`${getStatusColor(service.status)} border text-xs`}>
                    {service.status}
                  </Badge>
                  <Badge variant="outline" className="text-xs">{getCategoryLabel(service.category)}</Badge>
                </div>
              </div>
            </MIUICardHeader>

            <MIUICardContent>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{service.description}</p>
              
              <div className="space-y-3 mb-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="font-semibold">₹{service.price}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="truncate">{service.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span>Bookings: {service.bookings}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span>Rating: {service.rating > 0 ? `${service.rating}/5` : 'No ratings yet'}</span>
                  </div>
                </div>
              </div>
            </MIUICardContent>

            <MIUICardActions>
              <Button 
                size="sm" 
                variant="outline" 
                className="flex-1"
                onClick={() => previewService(service)}
              >
                <Eye className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Preview</span>
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                className="flex-1"
                onClick={() => editService(service)}
              >
                <Edit className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => duplicateService(service)}
                className="flex-1"
              >
                <Copy className="h-4 w-4 mr-1" />
                <span className="hidden sm:inline">Duplicate</span>
              </Button>
            </MIUICardActions>
          </MIUICard>
        ))}
      </ResponsiveGrid>
    </div>
  );
};

export default SPServiceListWidget;