import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ChevronRight,
  Mail,
  Calendar,
} from 'lucide-react';
import { HeritageUser } from '@/api/heritageUserService';

const DefaultAvatar: React.FC<{ name: string; className?: string }> = ({ name, className = '' }) => {
  const initials = name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const colors = [
    'bg-orange-400',
    'bg-amber-400',
    'bg-yellow-500',
    'bg-rose-400',
    'bg-sky-400',
    'bg-emerald-400',
    'bg-cyan-400',
    'bg-lime-500',
  ];
  const colorIndex = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
  const bgColor = colors[colorIndex];

  return (
    <div className={`${bgColor} ${className} flex items-center justify-center text-white font-semibold`}>
      {initials}
    </div>
  );
};

interface HeritageUserCardProps {
  user: HeritageUser;
  onSelect: (user: HeritageUser) => void;
  compact?: boolean;
}

export const HeritageUserCard: React.FC<HeritageUserCardProps> = ({ user, onSelect, compact = false }) => {
  const [imageError, setImageError] = useState(false);
  const hasProfilePic = user.profilePicPresignedUrl || user.profilePicThumbnailPresignedUrl;
  const profilePicUrl = user.profilePicThumbnailPresignedUrl || user.profilePicPresignedUrl;
  const showDefaultAvatar = !hasProfilePic || imageError || !profilePicUrl;

  const handleImageError = () => {
    setImageError(true);
  };

  const getReligionBadge = () => {
    if (!user.religion || user.religion === 'None') return null;
    return (
      <Badge className="bg-orange-100 text-orange-700 border-0 text-[10px]">
        {user.religion}
      </Badge>
    );
  };

  const getSubtitleText = () => {
    if (user.totalExperienceYears) {
      return `${user.totalExperienceYears} yrs experience`;
    }
    if (user.phone || user.contactNumber) {
      return user.phone || user.contactNumber;
    }
    if (user.isWorking) {
      return 'Available Now';
    }
    return user.email ? user.email.split('@')[0] : 'Guide';
  };

  if (compact) {
    return (
      <Card
        className="p-4 cursor-pointer bg-white shadow-sm border border-gray-100 hover:shadow-md hover:border-orange-200 transition-all group"
        onClick={() => onSelect(user)}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            {showDefaultAvatar ? (
              <DefaultAvatar name={user.name} className="w-12 h-12 rounded-full shadow" />
            ) : (
              <img
                src={profilePicUrl!}
                alt={user.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                onError={handleImageError}
              />
            )}
            {user.isWorking && (
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-gray-900 text-sm truncate group-hover:text-orange-600 transition-colors">
              {user.title ? `${user.title} ` : ''}{user.name}
            </h4>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>{getSubtitleText()}</span>
            </div>
          </div>
          {getReligionBadge()}
        </div>
      </Card>
    );
  }

  return (
    <Card
      className="p-5 cursor-pointer bg-white shadow-sm border border-gray-100 hover:shadow-md hover:border-orange-200 transition-all group"
      onClick={() => onSelect(user)}
    >
      <div className="flex items-start gap-4 mb-4">
        <div className="relative">
          {showDefaultAvatar ? (
            <DefaultAvatar name={user.name} className="w-16 h-16 rounded-full shadow text-xl" />
          ) : (
            <img
              src={profilePicUrl!}
              alt={user.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-orange-100 shadow"
              onError={handleImageError}
            />
          )}
          {user.isWorking && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
              <span className="text-white text-[8px] font-bold">ON</span>
            </div>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
                {user.title ? `${user.title} ` : ''}{user.name}
              </h4>
              <p className="text-sm text-gray-500">{getSubtitleText()}</p>
            </div>
            {getReligionBadge()}
          </div>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {user.email}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {user.role && (
          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
            {user.role.replace(/_/g, ' ')}
          </span>
        )}
      </div>

      {(user.phone || user.contactNumber) && (
        <p className="text-xs text-gray-500 mb-4">
          Contact: {user.phone || user.contactNumber}
        </p>
      )}

      <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          Joined {new Date(user.createdAt).toLocaleDateString()}
        </span>
      </div>

      <div className="flex items-center justify-end">
        <Button
          variant="outline"
          size="sm"
          className="group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500 transition-colors"
        >
          View Profile
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </Card>
  );
};

interface HeritageUsersGridProps {
  users: HeritageUser[];
  onSelect: (user: HeritageUser) => void;
  compact?: boolean;
  columns?: 1 | 2 | 3;
}

export const HeritageUsersGrid: React.FC<HeritageUsersGridProps> = ({
  users,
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
      {users.map(user => (
        <HeritageUserCard
          key={user.id}
          user={user}
          onSelect={onSelect}
          compact={compact}
        />
      ))}
    </div>
  );
};

export default HeritageUserCard;
