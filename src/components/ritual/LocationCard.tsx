import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { Location } from '@/api/locationService';

const fixImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  return url.replace(/([^:]\/)\/+/g, '$1');
};

const DefaultLocationThumbnail: React.FC<{ name: string; locationType: string; className?: string }> = ({
  name,
  locationType,
  className = ''
}) => {
  const gradients = [
    'from-blue-400 to-cyan-400',
    'from-orange-400 to-amber-400',
    'from-emerald-400 to-teal-400',
    'from-rose-400 to-pink-400',
    'from-violet-400 to-purple-400',
    'from-sky-400 to-indigo-400',
    'from-lime-400 to-green-400',
    'from-amber-400 to-yellow-400',
  ];
  const gradientIndex = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % gradients.length;
  const gradient = gradients[gradientIndex];

  const getIcon = () => {
    switch (locationType?.toUpperCase()) {
      case 'TEMPLE':
        return '🛕';
      case 'CHURCH':
        return '⛪';
      case 'MOSQUE':
        return '🕌';
      case 'GURDWARA':
        return '🙏';
      case 'SHRINE':
        return '⛩️';
      default:
        return '🛕';
    }
  };

  return (
    <div className={`bg-gradient-to-br ${gradient} ${className} flex items-center justify-center`}>
      <span className="text-3xl">{getIcon()}</span>
    </div>
  );
};

interface LocationCardProps {
  location: Location;
  onSelect: (location: Location) => void;
  compact?: boolean;
}

export const LocationCard: React.FC<LocationCardProps> = ({ location, onSelect, compact = false }) => {
  const [imageError, setImageError] = useState(false);
  const hasImage = location.images && location.images.length > 0;
  const imageUrl = hasImage ? fixImageUrl(location.images![0].thumbnailPresignedUrl) : null;
  const showDefaultThumbnail = !hasImage || imageError || !imageUrl;

  const getLocationString = () => {
    const parts = [];
    if (location.districtName) parts.push(location.districtName);
    if (location.stateName) parts.push(location.stateName);
    return parts.join(', ') || location.address || 'Location';
  };

  const handleImageError = () => {
    setImageError(true);
  };

  if (compact) {
    return (
      <Card
        className="overflow-hidden cursor-pointer bg-white shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all group"
        onClick={() => onSelect(location)}
      >
        <div className="flex">
          <div className="w-20 h-20 flex-shrink-0">
            {showDefaultThumbnail ? (
              <DefaultLocationThumbnail
                name={location.name}
                locationType={location.locationType}
                className="w-full h-full"
              />
            ) : (
              <img
                src={imageUrl!}
                alt={location.name}
                className="w-full h-full object-cover"
                onError={handleImageError}
              />
            )}
          </div>

          <div className="flex-1 p-3 min-w-0">
            <h4 className="font-semibold text-gray-900 text-sm truncate group-hover:text-blue-600 transition-colors">
              {location.name}
            </h4>
            <p className="text-xs text-gray-500 flex items-center gap-1 mt-1 truncate">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              {getLocationString()}
            </p>
            {location.locationType && (
              <Badge className="mt-1.5 bg-blue-50 text-blue-600 border-0 text-[10px]">
                {location.locationType}
              </Badge>
            )}
          </div>

          <div className="flex items-center pr-3">
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      className="overflow-hidden cursor-pointer bg-white shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all group"
      onClick={() => onSelect(location)}
    >
      <div className="h-32 relative">
        {showDefaultThumbnail ? (
          <DefaultLocationThumbnail
            name={location.name}
            locationType={location.locationType}
            className="w-full h-full"
          />
        ) : (
          <img
            src={imageUrl!}
            alt={location.name}
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
        )}

        {location.locationType && (
          <Badge className="absolute top-2 left-2 bg-white/90 text-gray-700 border-0 text-xs shadow-sm">
            {location.locationType}
          </Badge>
        )}

        {location.isActive && (
          <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white shadow-sm" />
        )}
      </div>

      <div className="p-4">
        <h4 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
          {location.name}
        </h4>

        <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-1">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{getLocationString()}</span>
        </p>

        {location.description && (
          <p className="text-xs text-gray-400 mt-2 line-clamp-2">
            {location.description}
          </p>
        )}

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            {location.pinCode && (
              <span className="bg-gray-100 px-2 py-0.5 rounded">
                {location.pinCode}
              </span>
            )}
          </div>
          <span className="text-xs text-blue-600 font-medium group-hover:underline">
            View Details →
          </span>
        </div>
      </div>
    </Card>
  );
};

interface LocationsGridProps {
  locations: Location[];
  onSelect: (location: Location) => void;
  compact?: boolean;
  columns?: 1 | 2 | 3;
}

export const ApiLocationsGrid: React.FC<LocationsGridProps> = ({
  locations,
  onSelect,
  compact = false,
  columns = 2
}) => {
  const gridClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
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

export default LocationCard;
