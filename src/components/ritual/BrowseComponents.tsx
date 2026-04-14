import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  MapPin,
  Star,
  Clock,
  Users,
  Building,
  Church,
  Landmark,
  Home as HomeIcon,
  ChevronRight,
  Sparkles,
  Calendar
} from 'lucide-react';
// Legacy types and functions - kept for compatibility
type SacredLocation = any;
type HeritageGuide = any;
type RitualService = any;
const getRitualsAtLocation = (_locationId?: string) => [];
const getGuidesForService = (_serviceId?: string) => [];
const getLocationsForRitual = (_ritualId?: string) => [];
const getRitualsByGuide = (_guideId?: string) => [];
const getLocationsByGuide = (_guideId?: string) => [];

// ==================== LOCATION CARD ====================
interface LocationCardProps {
  location: SacredLocation;
  onSelect: (location: SacredLocation) => void;
  compact?: boolean;
}

const getVenueIcon = (type: string) => {
  switch (type) {
    case 'temple':
      return <Building className="h-4 w-4" />;
    case 'church':
      return <Church className="h-4 w-4" />;
    case 'mosque':
    case 'gurdwara':
      return <Landmark className="h-4 w-4" />;
    case 'home':
      return <HomeIcon className="h-4 w-4" />;
    default:
      return <Building className="h-4 w-4" />;
  }
};

export const LocationCard: React.FC<LocationCardProps> = ({ location, onSelect, compact = false }) => {
  const availableRituals = getRitualsAtLocation(location.id);

  if (compact) {
    return (
      <Card
        className="p-4 cursor-pointer hover:shadow-md hover:border-orange-200 transition-all group"
        onClick={() => onSelect(location)}
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
            <img
              src={location.photo}
              alt={location.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 truncate group-hover:text-orange-600 transition-colors">
              {location.name}
            </h4>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {location.state}
            </p>
          </div>
          {location.isPopular && (
            <Badge className="bg-orange-100 text-orange-600 border-0 text-[10px]">
              Popular
            </Badge>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card
      className="overflow-hidden cursor-pointer hover:shadow-lg hover:border-orange-200 transition-all group"
      onClick={() => onSelect(location)}
    >
      {/* Image Section */}
      <div className="relative h-36 overflow-hidden">
        <img
          src={location.photo}
          alt={location.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <h4 className="font-bold text-white text-lg">{location.name}</h4>
          <p className="text-white/80 text-sm flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {location.city}, {location.state}
          </p>
        </div>
        {location.isPopular && (
          <Badge className="absolute top-3 right-3 bg-orange-500 text-white border-0">
            Popular
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-sm text-gray-600 line-clamp-2 mb-3">{location.description}</p>

        {/* Speciality */}
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-orange-500" />
          <span className="text-sm font-medium text-orange-600">{location.speciality}</span>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <span className="flex items-center gap-1">
            <Building className="h-3 w-3" />
            {location.venues.length} Venues
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {availableRituals.length} Rituals
          </span>
        </div>

        {/* Venue Types */}
        <div className="flex flex-wrap gap-1 mb-3">
          {[...new Set(location.venues.map(v => v.type))].slice(0, 3).map(type => (
            <span key={type} className="text-[10px] px-2 py-1 bg-gray-100 text-gray-600 rounded-full capitalize">
              {type}
            </span>
          ))}
        </div>

        <Button
          variant="outline"
          size="sm"
          className="w-full group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500 transition-colors"
        >
          Browse Rituals
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </Card>
  );
};

// ==================== RITUAL SERVICE CARD ====================
interface RitualCardProps {
  ritual: RitualService;
  onSelect: (ritual: RitualService) => void;
  compact?: boolean;
}

export const RitualCard: React.FC<RitualCardProps> = ({ ritual, onSelect, compact = false }) => {
  const availableGuides = getGuidesForService(ritual.id);
  const availableLocations = getLocationsForRitual(ritual.id);
  const availableCount = availableGuides.filter(g => g.isAvailable).length;

  if (compact) {
    return (
      <Card
        className="p-4 cursor-pointer hover:shadow-md hover:border-orange-200 transition-all group"
        onClick={() => onSelect(ritual)}
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-orange-50 rounded-xl flex items-center justify-center flex-shrink-0">
            <Sparkles className="h-5 w-5 text-orange-500" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-semibold text-gray-900 text-sm group-hover:text-orange-600 transition-colors">
                  {ritual.name}
                </h4>
                <p className="text-xs text-gray-500">{ritual.category}</p>
              </div>
              {ritual.isPopular && (
                <Badge className="bg-orange-100 text-orange-600 border-0 text-[10px] flex-shrink-0">
                  Popular
                </Badge>
              )}
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-base font-bold text-orange-600">
                ₹{ritual.price.toLocaleString()}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                availableCount > 0
                  ? 'bg-green-100 text-green-600'
                  : 'bg-gray-100 text-gray-500'
              }`}>
                {availableCount > 0 ? `${availableCount} Guides` : 'Limited'}
              </span>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      className="p-5 cursor-pointer hover:shadow-lg hover:border-orange-200 transition-all group"
      onClick={() => onSelect(ritual)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-50 rounded-xl flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-orange-500" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
              {ritual.name}
            </h4>
            <p className="text-xs text-gray-500">{ritual.category}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {ritual.isPopular && (
            <Badge className="bg-orange-500 text-white border-0 text-[10px]">
              Popular
            </Badge>
          )}
          <span className={`text-xs px-2 py-1 rounded-md font-medium ${
            availableCount > 0
              ? 'bg-green-100 text-green-600'
              : 'bg-gray-100 text-gray-500'
          }`}>
            {availableCount > 0 ? `${availableCount} Guides Available` : 'Limited'}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-500 mb-4 line-clamp-2">{ritual.description}</p>

      {/* Info Row */}
      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4">
        <div className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-gray-400" />
          <span>{ritual.duration}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-gray-400" />
          <span>{availableLocations.length} Locations</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users className="h-4 w-4 text-gray-400" />
          <span>{availableGuides.length} Guides</span>
        </div>
      </div>

      {/* Price & Action */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xl font-bold text-orange-600">
            ₹{ritual.price.toLocaleString()}
          </span>
          {ritual.priceRange && (
            <p className="text-xs text-gray-400">
              Range: ₹{ritual.priceRange.min.toLocaleString()} - ₹{ritual.priceRange.max.toLocaleString()}
            </p>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500 transition-colors"
        >
          Book Now
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </Card>
  );
};

// ==================== HERITAGE GUIDE CARD ====================
interface HeritageGuideCardProps {
  guide: HeritageGuide;
  onSelect: (guide: HeritageGuide) => void;
  compact?: boolean;
}

export const HeritageGuideCard: React.FC<HeritageGuideCardProps> = ({ guide, onSelect, compact = false }) => {
  const rituals = getRitualsByGuide(guide.id);
  const locations = getLocationsByGuide(guide.id);

  if (compact) {
    return (
      <Card
        className={`p-4 cursor-pointer hover:shadow-md hover:border-orange-200 transition-all group ${
          !guide.isAvailable ? 'opacity-60' : ''
        }`}
        onClick={() => onSelect(guide)}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={guide.photo}
              alt={guide.name}
              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
            />
            {guide.isAvailable && (
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 text-sm truncate group-hover:text-orange-600 transition-colors">
              {guide.title} {guide.name}
            </h4>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                {guide.rating}
              </span>
              <span>{guide.experience}</span>
            </div>
          </div>
          {!guide.isAvailable && (
            <Badge variant="outline" className="text-[10px] text-gray-500">
              Busy
            </Badge>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card
      className={`p-5 cursor-pointer hover:shadow-lg hover:border-orange-200 transition-all group ${
        !guide.isAvailable ? 'opacity-70' : ''
      }`}
      onClick={() => onSelect(guide)}
    >
      {/* Header with Photo */}
      <div className="flex items-start gap-4 mb-4">
        <div className="relative">
          <img
            src={guide.photo}
            alt={guide.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-orange-100 shadow"
          />
          {guide.isAvailable && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
              <span className="text-white text-[8px] font-bold">ON</span>
            </div>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
                {guide.title} {guide.name}
              </h4>
              <p className="text-sm text-gray-500">{guide.experience} experience</p>
            </div>
            {!guide.isAvailable && (
              <Badge variant="outline" className="text-xs text-gray-500">
                Currently Busy
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="flex items-center gap-1 text-sm">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              <span className="font-medium">{guide.rating}</span>
            </span>
            <span className="text-sm text-gray-500">{guide.totalBookings} bookings</span>
          </div>
        </div>
      </div>

      {/* Languages */}
      <div className="flex flex-wrap gap-1 mb-3">
        {guide.languages.map(lang => (
          <span key={lang} className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
            {lang}
          </span>
        ))}
      </div>

      {/* Specialties */}
      <div className="flex flex-wrap gap-1 mb-4">
        {guide.specialties.slice(0, 4).map(specialty => (
          <span key={specialty} className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full">
            {specialty}
          </span>
        ))}
        {guide.specialties.length > 4 && (
          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
            +{guide.specialties.length - 4} more
          </span>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {rituals.length} Rituals
        </span>
        <span className="flex items-center gap-1">
          <MapPin className="h-3 w-3" />
          {locations.length} Locations
        </span>
      </div>

      {/* Price & Action */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-lg font-bold text-orange-600">
            ₹{guide.priceRange.min.toLocaleString()} - ₹{guide.priceRange.max.toLocaleString()}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500 transition-colors"
          disabled={!guide.isAvailable}
        >
          {guide.isAvailable ? 'Book Now' : 'Unavailable'}
          {guide.isAvailable && <ChevronRight className="h-4 w-4 ml-1" />}
        </Button>
      </div>
    </Card>
  );
};

// ==================== GRID COMPONENTS ====================
interface LocationsGridProps {
  locations: SacredLocation[];
  onSelect: (location: SacredLocation) => void;
  compact?: boolean;
  columns?: 1 | 2 | 3 | 4;
}

export const LocationsGrid: React.FC<LocationsGridProps> = ({
  locations,
  onSelect,
  compact = false,
  columns = 3
}) => {
  // Responsive grid classes - always start with 1 column on mobile
  const gridClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
  }[columns];

  return (
    <div className={`grid ${gridClass} gap-3 sm:gap-4`}>
      {locations.map(location => (
        <LocationCard
          key={location.id}
          location={location}
          onSelect={onSelect}
          compact={compact}
        />
      ))}
    </div>
  );
};

interface RitualsGridProps {
  rituals: RitualService[];
  onSelect: (ritual: RitualService) => void;
  compact?: boolean;
  columns?: 1 | 2 | 3;
}

export const RitualsGrid: React.FC<RitualsGridProps> = ({
  rituals,
  onSelect,
  compact = false,
  columns = 2
}) => {
  // Responsive grid - 1 column on mobile, then scale up
  const gridClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
  }[columns];

  return (
    <div className={`grid ${gridClass} gap-3 sm:gap-4`}>
      {rituals.map(ritual => (
        <RitualCard
          key={ritual.id}
          ritual={ritual}
          onSelect={onSelect}
          compact={compact}
        />
      ))}
    </div>
  );
};

interface GuidesGridProps {
  guides: HeritageGuide[];
  onSelect: (guide: HeritageGuide) => void;
  compact?: boolean;
  columns?: 1 | 2 | 3;
}

export const GuidesGrid: React.FC<GuidesGridProps> = ({
  guides,
  onSelect,
  compact = false,
  columns = 2
}) => {
  // Responsive grid - 1 column on mobile, then scale up
  const gridClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
  }[columns];

  return (
    <div className={`grid ${gridClass} gap-3 sm:gap-4`}>
      {guides.map(guide => (
        <HeritageGuideCard
          key={guide.id}
          guide={guide}
          onSelect={onSelect}
          compact={compact}
        />
      ))}
    </div>
  );
};

// ==================== SECTION HEADERS ====================
interface BrowseSectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  count?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const BrowseSectionHeader: React.FC<BrowseSectionHeaderProps> = ({
  title,
  subtitle,
  icon,
  count,
  action
}) => {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-3">
        {icon && (
          <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
            {icon}
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            {title}
            {count !== undefined && (
              <span className="text-sm font-normal text-gray-500">({count})</span>
            )}
          </h3>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      </div>
      {action && (
        <Button variant="ghost" size="sm" onClick={action.onClick}>
          {action.label}
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      )}
    </div>
  );
};
