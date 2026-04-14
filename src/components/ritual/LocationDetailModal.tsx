import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  X,
  ExternalLink,
} from "lucide-react";
import { Location } from "@/api/locationService";

const fixImageUrl = (url: string | null | undefined): string | null => {
  if (!url) return null;
  return url.replace(/([^:]\/)\/+/g, '$1');
};

const getLocationIcon = (locationType: string) => {
  switch (locationType?.toUpperCase()) {
    case 'TEMPLE': return '🛕';
    case 'CHURCH': return '⛪';
    case 'MOSQUE': return '🕌';
    case 'GURDWARA': return '🙏';
    case 'SHRINE': return '⛩️';
    default: return '🛕';
  }
};

const DefaultLocationImage: React.FC<{ name: string; locationType: string; className?: string }> = ({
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

  return (
    <div className={`bg-gradient-to-br ${gradient} ${className} flex items-center justify-center`}>
      <span className="text-6xl">{getLocationIcon(locationType)}</span>
    </div>
  );
};

interface LocationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: Location | null;
  onBookRitual?: (location: Location) => void;
}

const LocationDetailModal: React.FC<LocationDetailModalProps> = ({
  isOpen,
  onClose,
  location,
  onBookRitual,
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setImageError(false);
    }
  }, [isOpen, location?.id]);

  if (!location) return null;

  const hasImage = location.images && location.images.length > 0;
  const imageUrl = hasImage ? fixImageUrl(location.images![0].imagePresignedUrl) : null;
  const showDefaultImage = !hasImage || imageError || !imageUrl;

  const getLocationString = () => {
    const parts = [];
    if (location.districtName) parts.push(location.districtName);
    if (location.stateName) parts.push(location.stateName);
    return parts.join(', ');
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const handleGetDirections = () => {
    if (location.latitude && location.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}`;
      window.open(url, '_blank');
    } else if (location.address) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(location.address)}`;
      window.open(url, '_blank');
    }
  };

  const handleBookRitual = () => {
    if (onBookRitual) {
      onBookRitual(location);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden gap-0 [&>button]:hidden bg-white rounded-2xl">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4 text-white" />
        </button>

        <div className="h-48 relative">
          {showDefaultImage ? (
            <DefaultLocationImage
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

        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl mt-0.5">{getLocationIcon(location.locationType)}</span>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {location.name}{location.cityName ? `, ${location.cityName}` : ''}
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {getLocationString()}
              </p>
            </div>
          </div>

          {location.description && (
            <p className="text-sm text-gray-600 leading-relaxed">
              {location.description}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            {location.address && (
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 mb-1">Address</p>
                <p className="text-sm font-medium text-gray-900 line-clamp-2">{location.address}</p>
              </div>
            )}

            {location.pinCode && (
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 mb-1">Pin Code</p>
                <p className="text-sm font-medium text-gray-900">{location.pinCode}</p>
              </div>
            )}

            {location.stateName && (
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 mb-1">State</p>
                <p className="text-sm font-medium text-gray-900">{location.stateName}</p>
              </div>
            )}

            {location.districtName && (
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 mb-1">District</p>
                <p className="text-sm font-medium text-gray-900">{location.districtName}</p>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1 h-11 text-sm font-medium rounded-xl border-gray-200 hover:bg-gray-50"
              onClick={handleGetDirections}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Get Directions
            </Button>
            <Button
              className="flex-1 h-11 text-sm font-medium rounded-xl bg-orange-500 hover:bg-orange-600 text-white"
              onClick={handleBookRitual}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Book Ritual
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LocationDetailModal;
