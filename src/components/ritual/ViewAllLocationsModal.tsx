import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Search,
  X,
  Calendar,
  Loader2,
  Eye,
} from "lucide-react";
import { locationService, Location, PaginationInfo } from "@/api/locationService";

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
      case 'TEMPLE': return '🛕';
      case 'CHURCH': return '⛪';
      case 'MOSQUE': return '🕌';
      case 'GURDWARA': return '🙏';
      case 'SHRINE': return '⛩️';
      default: return '🛕';
    }
  };

  return (
    <div className={`bg-gradient-to-br ${gradient} ${className} flex items-center justify-center`}>
      <span className="text-2xl">{getIcon()}</span>
    </div>
  );
};

interface ViewAllLocationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  locations?: Location[];
  isLoading?: boolean;
  onSelectLocation: (location: Location) => void;
  onBookRitual?: (location: Location) => void;
}

const PAGE_SIZE = 12;

const ViewAllLocationsModal: React.FC<ViewAllLocationsModalProps> = ({
  isOpen,
  onClose,
  locations: initialLocations,
  isLoading: externalLoading = false,
  onSelectLocation,
  onBookRitual,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const [locations, setLocations] = useState<Location[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchLocations = useCallback(async (page: number, search: string, append: boolean = false) => {
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await locationService.getLocations({
        page,
        size: PAGE_SIZE,
        search: search || undefined,
        isActive: true,
      });

      if (response.status === 'SUCCESS' && response.data) {
        if (append) {
          setLocations(prev => [...prev, ...response.data]);
        } else {
          setLocations(response.data);
        }
        setPagination(response.pagination);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error('Error fetching locations:', error);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setLocations([]);
      setCurrentPage(0);
      setPagination(null);
      setSearchInput('');
      setSearchQuery('');
      fetchLocations(0, '');
    }
  }, [isOpen, fetchLocations]);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      if (isOpen && searchInput !== searchQuery) {
        setSearchQuery(searchInput);
        setLocations([]);
        setCurrentPage(0);
        fetchLocations(0, searchInput);
      }
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchInput, isOpen, searchQuery, fetchLocations]);

  const loadMore = useCallback(() => {
    if (pagination?.hasNext && !isLoadingMore && !isLoading) {
      fetchLocations(currentPage + 1, searchQuery, true);
    }
  }, [pagination, isLoadingMore, isLoading, currentPage, searchQuery, fetchLocations]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && pagination?.hasNext && !isLoadingMore && !isLoading) {
          loadMore();
        }
      },
      { threshold: 0.1, root: scrollContainerRef.current }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [pagination, isLoadingMore, isLoading, loadMore]);

  const handleImageError = (locationId: string) => {
    setImageErrors(prev => new Set(prev).add(locationId));
  };

  const clearSearch = () => {
    setSearchInput('');
  };

  const handleViewDetails = (location: Location) => {
    onSelectLocation(location);
  };

  const handleBookRitualClick = (location: Location, e: React.MouseEvent) => {
    e.stopPropagation();
    onClose();
    if (onBookRitual) {
      onBookRitual(location);
    }
  };

  const getLocationString = (location: Location) => {
    const parts = [];
    if (location.districtName) parts.push(location.districtName);
    if (location.stateName) parts.push(location.stateName);
    return parts.join(', ') || location.address || 'Location';
  };

  const displayLoading = externalLoading || isLoading;
  const totalItems = pagination?.totalItems || locations.length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[85vh] p-0 overflow-hidden gap-0 flex flex-col [&>button]:hidden">
        <DialogHeader className="px-5 pt-5 pb-4 border-b bg-gradient-to-r from-blue-50 to-cyan-50 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold text-gray-900">
                  All Sacred Locations
                </DialogTitle>
                <p className="text-sm text-gray-500">
                  {totalItems} locations available
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          <div className="mt-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
              <input
                type="text"
                placeholder="Search locations..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-11 pr-10 py-2.5 w-full bg-white border border-gray-200 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:border-blue-300 focus:ring-1 focus:ring-blue-100"
              />
              {searchInput && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </DialogHeader>

        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4">
          {displayLoading && locations.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <span className="ml-3 text-gray-500">Loading locations...</span>
            </div>
          ) : locations.length === 0 ? (
            <div className="text-center py-16">
              <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">
                {searchInput ? 'No locations match your search' : 'No locations available'}
              </p>
              {searchInput && (
                <button
                  onClick={clearSearch}
                  className="text-blue-500 mt-2 text-sm hover:underline"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {locations.map((location) => {
                const hasImage = location.images && location.images.length > 0;
                const imageUrl = hasImage ? fixImageUrl(location.images![0].thumbnailPresignedUrl) : null;
                const showDefaultImage = !hasImage || imageErrors.has(location.id) || !imageUrl;

                return (
                  <div
                    key={location.id}
                    className="group bg-slate-50/80 rounded-xl border border-gray-200 shadow-md overflow-hidden hover:shadow-xl hover:border-blue-300 hover:bg-white transition-all"
                  >
                    <div className="h-28 relative">
                      {showDefaultImage ? (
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
                          onError={() => handleImageError(location.id)}
                        />
                      )}

                      {location.locationType && (
                        <Badge className="absolute top-2 left-2 bg-white/90 text-gray-700 border-0 text-[10px] shadow-sm">
                          {location.locationType}
                        </Badge>
                      )}

                      {location.isActive && (
                        <div className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border border-white shadow-sm" />
                      )}
                    </div>

                    <div className="p-3">
                      <h4 className="font-semibold text-gray-900 text-sm truncate">
                        {location.name}
                      </h4>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-1 truncate">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        {getLocationString(location)}
                      </p>

                      <div className="flex gap-2 mt-3 pt-2 border-t border-gray-100">
                        <button
                          onClick={() => handleViewDetails(location)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-gray-600 hover:text-gray-800 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                        <button
                          onClick={(e) => handleBookRitualClick(location, e)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          Book
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {pagination?.hasNext && !displayLoading && (
            <div ref={loaderRef} className="flex items-center justify-center py-6">
              <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
              <span className="ml-2 text-sm text-gray-500">Loading more...</span>
            </div>
          )}
          {!pagination?.hasNext && locations.length > 0 && (
            <p className="text-center text-sm text-gray-400 py-4">
              Showing all {totalItems} locations
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewAllLocationsModal;
