import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Clock,
  MapPin,
  Star,
  Users,
  Flame,
  Home,
  Heart,
  Sun,
  Moon,
  Music,
  BookOpen,
  Sparkles,
  Baby,
  Cross,
  Building
} from 'lucide-react';
// Legacy types and functions - kept for compatibility
type RitualService = any;
type HeritageGuide = any;
const getGuidesForService = () => [];

interface RitualServiceCardProps {
  service: RitualService;
  onBook: (service: RitualService) => void;
  compact?: boolean;
}

// Get category icon
const getCategoryIcon = (category: string) => {
  switch (category.toLowerCase()) {
    case 'ancestral rituals':
      return <Flame className="h-5 w-5 text-orange-500" />;
    case 'house ceremonies':
    case 'blessings':
      return <Home className="h-5 w-5 text-blue-500" />;
    case 'wedding services':
      return <Heart className="h-5 w-5 text-pink-500" />;
    case 'healing & planetary':
      return <Sun className="h-5 w-5 text-yellow-500" />;
    case 'memorial':
      return <Moon className="h-5 w-5 text-purple-500" />;
    case 'religious ceremonies':
      return <Sparkles className="h-5 w-5 text-amber-500" />;
    case 'sacraments':
      return <Cross className="h-5 w-5 text-indigo-500" />;
    case 'prayers':
    case 'prayer services':
      return <BookOpen className="h-5 w-5 text-teal-500" />;
    case 'life events':
      return <Baby className="h-5 w-5 text-green-500" />;
    case 'spiritual':
      return <Sparkles className="h-5 w-5 text-violet-500" />;
    default:
      return <Building className="h-5 w-5 text-gray-500" />;
  }
};

// Get available guides count for a service
const getAvailableGuidesCount = (service: RitualService): { total: number; available: number } => {
  const guides = getGuidesForService(service.id);
  const available = guides.filter(g => g.isAvailable).length;
  return { total: guides.length, available };
};

const RitualServiceCard: React.FC<RitualServiceCardProps> = ({ service, onBook, compact = false }) => {
  const guidesInfo = getAvailableGuidesCount(service);
  const guides = getGuidesForService(service.id);
  const topGuide = guides.find(g => g.isAvailable) || guides[0];

  if (compact) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md hover:border-orange-200 transition-all duration-200 cursor-pointer group"
        onClick={() => onBook(service)}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-orange-100 transition-colors">
            {getCategoryIcon(service.category)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-semibold text-gray-900 text-sm truncate group-hover:text-orange-600 transition-colors">
                  {service.name}
                </h4>
                <p className="text-xs text-gray-500">{service.category}</p>
              </div>
              {service.isPopular && (
                <Badge className="bg-orange-100 text-orange-600 border-0 text-[10px] px-1.5">
                  Popular
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-base font-bold text-orange-600">
                ₹{service.price.toLocaleString()}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                guidesInfo.available > 0
                  ? 'bg-green-100 text-green-600'
                  : 'bg-gray-100 text-gray-500'
              }`}>
                {guidesInfo.available > 0 ? `${guidesInfo.available} Available` : 'Limited'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-lg hover:border-orange-200 transition-all duration-300">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl flex items-center justify-center">
            {getCategoryIcon(service.category)}
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{service.name}</h4>
            <p className="text-xs text-gray-500">{service.category}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {service.isPopular && (
            <Badge className="bg-orange-500 text-white border-0 text-[10px]">
              Popular
            </Badge>
          )}
          <span className={`text-xs px-2.5 py-1 rounded-md font-medium ${
            guidesInfo.available > 0
              ? 'bg-green-100 text-green-600'
              : 'bg-gray-100 text-gray-500'
          }`}>
            {guidesInfo.available > 0 ? `${guidesInfo.available} Guides Available` : 'Limited Availability'}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-500 mb-4 line-clamp-2">{service.description}</p>

      {/* Info Row */}
      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
        <div className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-gray-400" />
          <span>{service.duration}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-gray-400" />
          <span className="truncate max-w-[120px]">{service.location}</span>
        </div>
        {topGuide && (
          <div className="flex items-center gap-1.5">
            <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
            <span>{topGuide.rating}</span>
          </div>
        )}
      </div>

      {/* Top Guide Preview */}
      {topGuide && (
        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-4">
          <img
            src={topGuide.photo}
            alt={topGuide.name}
            className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {topGuide.title} {topGuide.name}
            </p>
            <p className="text-xs text-gray-500">
              {topGuide.experience} • {topGuide.totalBookings} bookings
            </p>
          </div>
          {topGuide.isAvailable && (
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          )}
        </div>
      )}

      {/* Price & Actions */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xl font-bold text-orange-600">
            ₹{service.price.toLocaleString()}
          </span>
          {service.priceRange && (
            <p className="text-xs text-gray-400">
              Range: ₹{service.priceRange.min.toLocaleString()} - ₹{service.priceRange.max.toLocaleString()}
            </p>
          )}
        </div>
        <Button
          onClick={() => onBook(service)}
          className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-6 h-10 font-medium"
        >
          Book Now
        </Button>
      </div>
    </div>
  );
};

// Grid component for displaying multiple services
interface RitualServicesGridProps {
  services: RitualService[];
  onBook: (service: RitualService) => void;
  compact?: boolean;
  columns?: 1 | 2 | 3;
}

export const RitualServicesGrid: React.FC<RitualServicesGridProps> = ({
  services,
  onBook,
  compact = false,
  columns = 2
}) => {
  const gridClass = columns === 1
    ? 'grid-cols-1'
    : columns === 2
    ? 'grid-cols-1 md:grid-cols-2'
    : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div className={`grid ${gridClass} gap-4`}>
      {services.map(service => (
        <RitualServiceCard
          key={service.id}
          service={service}
          onBook={onBook}
          compact={compact}
        />
      ))}
    </div>
  );
};

export default RitualServiceCard;
