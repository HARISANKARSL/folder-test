import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  X,
  Clock,
  Users,
  IndianRupee,
  CalendarDays,
  Sparkles,
  Package,
} from "lucide-react";
import { RitualType } from "@/api/ritualService";

const DefaultRitualImage: React.FC<{ name: string; className?: string }> = ({
  name,
  className = ''
}) => {
  const gradients = [
    'from-orange-400 to-amber-400',
    'from-rose-400 to-pink-400',
    'from-violet-400 to-purple-400',
    'from-amber-400 to-yellow-400',
    'from-emerald-400 to-teal-400',
    'from-sky-400 to-indigo-400',
    'from-lime-400 to-green-400',
    'from-cyan-400 to-blue-400',
  ];
  const gradientIndex = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % gradients.length;
  const gradient = gradients[gradientIndex];

  return (
    <div className={`bg-gradient-to-br ${gradient} ${className} flex items-center justify-center`}>
      <Sparkles className="w-16 h-16 text-white/80" />
    </div>
  );
};

interface RitualDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  ritual: RitualType | null;
  onBookRitual?: (ritual: RitualType) => void;
}

const RitualDetailModal: React.FC<RitualDetailModalProps> = ({
  isOpen,
  onClose,
  ritual,
  onBookRitual,
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setImageError(false);
    }
  }, [isOpen, ritual?.id]);

  if (!ritual) return null;

  const hasImage = ritual.imageUrl || ritual.thumbnailUrl;
  const imageUrl = ritual.imageUrl || ritual.thumbnailUrl;
  const showDefaultImage = !hasImage || imageError || !imageUrl;

  const handleImageError = () => {
    setImageError(true);
  };

  const formatDuration = (hours: number) => {
    if (hours < 1) {
      return `${Math.round(hours * 60)} minutes`;
    }
    return hours === 1 ? '1 hour' : `${hours} hours`;
  };

  const handleBookRitual = () => {
    if (onBookRitual) {
      onBookRitual(ritual);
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
            <DefaultRitualImage
              name={ritual.name}
              className="w-full h-full"
            />
          ) : (
            <img
              src={imageUrl!}
              alt={ritual.name}
              className="w-full h-full object-cover"
              onError={handleImageError}
            />
          )}
          {ritual.category?.name && (
            <Badge className="absolute bottom-3 left-3 bg-white/90 text-gray-700 border-0 text-xs shadow-sm">
              {ritual.category.name}
            </Badge>
          )}
        </div>

        <div className="p-5 space-y-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">
              {ritual.name}
            </h2>
            {ritual.isActive && (
              <Badge className="bg-emerald-100 text-emerald-700 border-0 text-xs">
                Available
              </Badge>
            )}
          </div>

          {ritual.description && (
            <p className="text-sm text-gray-600 leading-relaxed">
              {ritual.description}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 p-3 bg-orange-50 rounded-xl">
              <IndianRupee className="w-4 h-4 text-orange-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Base Cost</p>
                <p className="text-sm font-bold text-orange-600">
                  {ritual.baseCost.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 bg-sky-50 rounded-xl">
              <Clock className="w-4 h-4 text-sky-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Duration</p>
                <p className="text-sm font-medium text-gray-900">
                  {formatDuration(ritual.durationHours)}
                </p>
              </div>
            </div>

            {(ritual.minParticipants > 0 || ritual.maxParticipants > 0) && (
              <div className="flex items-center gap-2 p-3 bg-violet-50 rounded-xl">
                <Users className="w-4 h-4 text-violet-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Participants</p>
                  <p className="text-sm font-medium text-gray-900">
                    {ritual.minParticipants === ritual.maxParticipants
                      ? ritual.minParticipants
                      : `${ritual.minParticipants} - ${ritual.maxParticipants}`}
                  </p>
                </div>
              </div>
            )}

            {ritual.requiredMaterials && (
              <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl col-span-2">
                <Package className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-500">Required Materials</p>
                  <p className="text-sm text-gray-700 truncate">
                    {ritual.requiredMaterials}
                  </p>
                </div>
              </div>
            )}
          </div>

          <Button
            className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 h-11 text-white font-medium"
            onClick={handleBookRitual}
          >
            <CalendarDays className="w-4 h-4 mr-2" />
            Book This Ritual
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RitualDetailModal;
