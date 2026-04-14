import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Phone,
  Calendar,
  Star,
  X,
} from "lucide-react";
import { HeritageUser } from "@/api/heritageUserService";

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
    <div className={`${bgColor} ${className} flex items-center justify-center text-white font-bold`}>
      {initials}
    </div>
  );
};

interface HeritageUserDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: HeritageUser | null;
}

const HeritageUserDetailModal: React.FC<HeritageUserDetailModalProps> = ({
  isOpen,
  onClose,
  user,
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setImageError(false);
    }
  }, [isOpen, user?.id]);

  if (!user) return null;

  const hasProfilePic = user.profilePicPresignedUrl || user.profilePicThumbnailPresignedUrl;
  const profilePicUrl = user.profilePicPresignedUrl || user.profilePicThumbnailPresignedUrl;
  const showDefaultAvatar = !hasProfilePic || imageError || !profilePicUrl;

  const handleImageError = () => {
    setImageError(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden gap-0 [&>button]:hidden">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4 text-gray-600" />
        </button>

        <div className="pt-8 pb-4 px-6 text-center bg-gradient-to-b from-orange-50 to-white">
          <div className="flex justify-center mb-4">
            {showDefaultAvatar ? (
              <DefaultAvatar
                name={user.name}
                className="w-20 h-20 rounded-full border-4 border-white shadow-lg text-2xl"
              />
            ) : (
              <img
                src={profilePicUrl!}
                alt={user.name}
                className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                onError={handleImageError}
              />
            )}
          </div>

          <h2 className="text-lg font-bold text-gray-900">
            {user.title ? `${user.title} ` : ''}{user.name}
          </h2>

          <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
            {user.religion && user.religion !== 'None' && (
              <Badge className="bg-orange-100 text-orange-700 border-0 text-xs">
                {user.religion}
              </Badge>
            )}
            {user.role && (
              <Badge variant="outline" className="text-gray-600 text-xs">
                {user.role.replace(/_/g, ' ')}
              </Badge>
            )}
            {user.isWorking && (
              <Badge className="bg-emerald-100 text-emerald-700 border-0 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1 animate-pulse"></span>
                Online
              </Badge>
            )}
          </div>
        </div>

        <div className="px-6 pb-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Mail className="w-4 h-4 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500">Email</p>
              <p className="text-sm text-gray-900 truncate">{user.email}</p>
            </div>
          </div>

          {(user.phone || user.contactNumber) && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                <Phone className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500">Phone</p>
                <p className="text-sm text-gray-900">{user.phone || user.contactNumber}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {user.totalExperienceYears && (
              <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl">
                <Star className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Experience</p>
                  <p className="text-sm font-medium text-gray-900">{user.totalExperienceYears} yrs</p>
                </div>
              </div>
            )}
            <div className={`flex items-center gap-2 p-3 bg-sky-50 rounded-xl ${!user.totalExperienceYears ? 'col-span-2' : ''}`}>
              <Calendar className="w-4 h-4 text-sky-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Joined</p>
                <p className="text-sm font-medium text-gray-900">{formatDate(user.createdAt)}</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default HeritageUserDetailModal;
