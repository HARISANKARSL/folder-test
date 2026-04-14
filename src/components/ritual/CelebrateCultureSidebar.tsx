import React from "react";
import {
  MapPin, User, Sparkles, Star, ChevronRight, Mail
} from "lucide-react";
// Legacy types - kept for compatibility
type HeritageGuide = any;
import { HeritageUser } from "@/api/heritageUserService";

// Default avatar component for sidebar
const SidebarDefaultAvatar: React.FC<{ name: string }> = ({ name }) => {
  const initials = name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Using lighter/warmer tones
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
    <div className={`${bgColor} w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-xs border-2 border-amber-200`}>
      {initials}
    </div>
  );
};

interface CelebrateCultureSidebarProps {
  onlineGuides: HeritageGuide[];
  heritageUsers?: HeritageUser[];
  onSelectGuide: (guide: HeritageGuide) => void;
  onSelectHeritageUser?: (user: HeritageUser) => void;
}

const CelebrateCultureSidebar: React.FC<CelebrateCultureSidebarProps> = ({
  onlineGuides,
  heritageUsers = [],
  onSelectGuide,
  onSelectHeritageUser
}) => {

  return (
    <aside className="hidden lg:block lg:w-72 flex-shrink-0">
      <div className="sticky top-4 space-y-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Browse By</h3>
            <div className="space-y-1">
              <button
                onClick={() => document.getElementById('sacred-locations')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50 transition-colors group text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                  <MapPin className="w-4 h-4 text-blue-600" />
                </div>
                <p className="flex-1 text-sm font-medium text-gray-800">Locations</p>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
              </button>
              <button
                onClick={() => document.getElementById('available-rituals')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-orange-50 transition-colors group text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                  <Sparkles className="w-4 h-4 text-orange-600" />
                </div>
                <p className="flex-1 text-sm font-medium text-gray-800">Rituals</p>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
              </button>
              <button
                onClick={() => document.getElementById('heritage-guides')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-amber-50 transition-colors group text-left"
              >
                <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center group-hover:bg-amber-100 transition-colors">
                  <User className="w-4 h-4 text-amber-600" />
                </div>
                <p className="flex-1 text-sm font-medium text-gray-800">Guides</p>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Available Now - Heritage Users from API */}
        {heritageUsers.length > 0 && (
          <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
            <div className="p-4">
              <h3 className="text-sm font-semibold text-green-700 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Available Now
              </h3>
              <div className="space-y-2">
                {heritageUsers.slice(0, 3).map(user => {
                  const hasProfilePic = user.profilePicPresignedUrl || user.profilePicThumbnailPresignedUrl;
                  const profilePicUrl = user.profilePicThumbnailPresignedUrl || user.profilePicPresignedUrl;

                  return (
                    <button
                      key={user.id}
                      onClick={() => onSelectHeritageUser?.(user)}
                      className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-green-50 transition-colors text-left group"
                    >
                      <div className="relative">
                        {hasProfilePic ? (
                          <img
                            src={profilePicUrl!}
                            alt={user.name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-green-200 group-hover:border-green-300 transition-colors"
                          />
                        ) : (
                          <SidebarDefaultAvatar name={user.name} />
                        )}
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1 truncate">
                          {user.religion && user.religion !== 'None' ? (
                            <span className="text-orange-600">{user.religion}</span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              <span className="truncate">{user.email}</span>
                            </span>
                          )}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 flex-shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Fallback to static guides if no heritage users */}
        {heritageUsers.length === 0 && onlineGuides.length > 0 && (
          <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
            <div className="p-4">
              <h3 className="text-sm font-semibold text-green-700 mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Available Now
              </h3>
              <div className="space-y-2">
                {onlineGuides.slice(0, 3).map(guide => (
                  <button
                    key={guide.id}
                    onClick={() => onSelectGuide(guide)}
                    className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-green-50 transition-colors text-left group"
                  >
                    <div className="relative">
                      <img
                        src={guide.photo}
                        alt={guide.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-green-200 group-hover:border-green-300 transition-colors"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{guide.name}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                        {guide.rating}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default CelebrateCultureSidebar;
