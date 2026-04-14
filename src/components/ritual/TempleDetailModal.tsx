import React from 'react';
import { X, MapPin, Clock, Calendar, Phone, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface TempleDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  temple: {
    name: string;
    location: string;
    description: string;
    photo: string;
    distance: string;
    timings: string;
    bestTime: string;
    contact: string;
    rituals: string[];
  } | null;
  onBookRitual?: () => void;
}

export const TempleDetailModal: React.FC<TempleDetailModalProps> = ({
  isOpen,
  onClose,
  temple,
  onBookRitual,
}) => {
  if (!isOpen || !temple) return null;

  const handleGetDirections = () => {
    // Open Google Maps with the temple location
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(temple.name + ' ' + temple.location)}`;
    window.open(mapsUrl, '_blank');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm shadow-lg flex items-center justify-center hover:bg-white transition-colors"
          >
            <X className="w-5 h-5 text-gray-700" />
          </button>

          {/* Temple Image */}
          <div className="relative h-64 overflow-hidden rounded-t-2xl">
            <img
              src={temple.photo}
              alt={temple.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Temple Name & Location */}
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">
                  {temple.name}
                </h2>
                <p className="text-sm text-gray-600">{temple.location}</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-700 leading-relaxed">
              {temple.description}
            </p>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-4">
              {/* Distance */}
              <div className="space-y-1">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Distance
                </div>
                <div className="text-base font-semibold text-gray-900">
                  {temple.distance}
                </div>
              </div>

              {/* Timings */}
              <div className="space-y-1">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Timings
                </div>
                <div className="text-base font-semibold text-gray-900">
                  {temple.timings}
                </div>
              </div>

              {/* Best Time */}
              <div className="space-y-1">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Best Time
                </div>
                <div className="text-base font-semibold text-gray-900">
                  {temple.bestTime}
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-1">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Contact
                </div>
                <div className="text-base font-semibold text-gray-900">
                  {temple.contact}
                </div>
              </div>
            </div>

            {/* Available Rituals */}
            {temple.rituals && temple.rituals.length > 0 && (
              <div className="space-y-3">
                <div className="text-sm font-semibold text-gray-900">
                  Available Rituals
                </div>
                <div className="flex flex-wrap gap-2">
                  {temple.rituals.map((ritual, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="bg-orange-50 text-orange-700 hover:bg-orange-100 border-orange-200"
                    >
                      {ritual}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 border-2 border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleGetDirections}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Get Directions
              </Button>
              <Button
                className="flex-1 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white shadow-lg"
                onClick={onBookRitual}
              >
                <Calendar className="w-4 h-4 mr-2" />
                Book Ritual
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TempleDetailModal;
