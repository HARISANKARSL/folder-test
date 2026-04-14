import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  Clock,
  ChevronRight,
  IndianRupee,
} from 'lucide-react';
import { RitualType } from '@/api/ritualService';

const DefaultRitualThumbnail: React.FC<{ name: string; className?: string }> = ({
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
    <div className={`bg-gradient-to-br ${gradient} ${className} flex items-center justify-center rounded-full`}>
      <Sparkles className="w-5 h-5 text-white/90" />
    </div>
  );
};

interface ApiRitualCardProps {
  ritual: RitualType;
  onSelect: (ritual: RitualType) => void;
  compact?: boolean;
}

export const ApiRitualCard: React.FC<ApiRitualCardProps> = ({ ritual, onSelect, compact = false }) => {
  const [imageError, setImageError] = useState(false);
  const hasImage = ritual.thumbnailUrl || ritual.imageUrl;
  const imageUrl = ritual.thumbnailUrl || ritual.imageUrl;
  const showDefaultThumbnail = !hasImage || imageError || !imageUrl;

  const handleImageError = () => {
    setImageError(true);
  };

  const formatDuration = (hours: number) => {
    if (hours < 1) {
      return `${Math.round(hours * 60)} mins`;
    }
    return hours === 1 ? '1 hour' : `${hours} hours`;
  };

  if (compact) {
    return (
      <Card
        className="p-4 cursor-pointer bg-white shadow-sm border border-gray-100 hover:shadow-md hover:border-orange-200 transition-all group"
        onClick={() => onSelect(ritual)}
      >
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            {showDefaultThumbnail ? (
              <DefaultRitualThumbnail
                name={ritual.name}
                className="w-12 h-12"
              />
            ) : (
              <img
                src={imageUrl!}
                alt={ritual.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                onError={handleImageError}
              />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 text-sm truncate group-hover:text-orange-600 transition-colors">
              {ritual.name}
            </h4>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDuration(ritual.durationHours)}
              </span>
              {ritual.category?.name && (
                <Badge className="bg-orange-50 text-orange-600 border-0 text-[10px]">
                  {ritual.category.name}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span className="text-sm font-bold text-orange-600 flex items-center">
              <IndianRupee className="w-3 h-3" />
              {ritual.baseCost.toLocaleString()}
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-orange-500" />
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      className="p-5 cursor-pointer bg-white shadow-sm border border-gray-100 hover:shadow-md hover:border-orange-200 transition-all group"
      onClick={() => onSelect(ritual)}
    >
      <div className="flex items-start gap-4 mb-4">
        <div className="flex-shrink-0">
          {showDefaultThumbnail ? (
            <DefaultRitualThumbnail
              name={ritual.name}
              className="w-16 h-16"
            />
          ) : (
            <img
              src={imageUrl!}
              alt={ritual.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-orange-100 shadow"
              onError={handleImageError}
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
                {ritual.name}
              </h4>
              {ritual.category?.name && (
                <Badge className="bg-orange-100 text-orange-700 border-0 text-xs mt-1">
                  {ritual.category.name}
                </Badge>
              )}
            </div>
            {ritual.isActive && (
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full flex-shrink-0" />
            )}
          </div>
        </div>
      </div>

      {ritual.description && (
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">
          {ritual.description}
        </p>
      )}

      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
        <div className="flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-gray-400" />
          <span>{formatDuration(ritual.durationHours)}</span>
        </div>
        {ritual.minParticipants > 0 && (
          <span>
            {ritual.minParticipants === ritual.maxParticipants
              ? `${ritual.minParticipants} participants`
              : `${ritual.minParticipants}-${ritual.maxParticipants} participants`}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <span className="text-lg font-bold text-orange-600 flex items-center">
          <IndianRupee className="w-4 h-4" />
          {ritual.baseCost.toLocaleString()}
        </span>
        <span className="text-xs text-orange-600 font-medium group-hover:underline flex items-center gap-1">
          View Details
          <ChevronRight className="w-4 h-4" />
        </span>
      </div>
    </Card>
  );
};

interface ApiRitualsGridProps {
  rituals: RitualType[];
  onSelect: (ritual: RitualType) => void;
  compact?: boolean;
  columns?: 1 | 2 | 3;
}

export const ApiRitualsGrid: React.FC<ApiRitualsGridProps> = ({
  rituals,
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
      {rituals.map(ritual => (
        <ApiRitualCard
          key={ritual.id}
          ritual={ritual}
          onSelect={onSelect}
          compact={compact}
        />
      ))}
    </div>
  );
};

export default ApiRitualCard;
