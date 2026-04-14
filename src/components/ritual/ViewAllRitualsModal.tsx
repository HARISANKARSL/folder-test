import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Search,
  X,
  Clock,
  Loader2,
  IndianRupee,
  CalendarDays,
  Eye,
} from "lucide-react";
import { ritualService, RitualType, PaginationInfo } from "@/api/ritualService";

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
      <Sparkles className="w-6 h-6 text-white/90" />
    </div>
  );
};

interface ViewAllRitualsModalProps {
  isOpen: boolean;
  onClose: () => void;
  rituals?: RitualType[];
  isLoading?: boolean;
  onSelectRitual: (ritual: RitualType) => void;
  onViewRitualDetails?: (ritual: RitualType) => void;
}

const PAGE_SIZE = 12;

const ViewAllRitualsModal: React.FC<ViewAllRitualsModalProps> = ({
  isOpen,
  onClose,
  rituals: initialRituals,
  isLoading: externalLoading = false,
  onSelectRitual,
  onViewRitualDetails,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const [rituals, setRituals] = useState<RitualType[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchRituals = useCallback(async (page: number, search: string, append: boolean = false) => {
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await ritualService.getRitualTypes({
        page,
        size: PAGE_SIZE,
        search: search || undefined,
        isActive: true,
      });

      if (response.status === 'SUCCESS' && response.data) {
        if (append) {
          setRituals(prev => [...prev, ...response.data]);
        } else {
          setRituals(response.data);
        }
        setPagination(response.pagination);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error('Error fetching rituals:', error);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setRituals([]);
      setCurrentPage(0);
      setPagination(null);
      setSearchInput('');
      setSearchQuery('');
      fetchRituals(0, '');
    }
  }, [isOpen, fetchRituals]);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      if (isOpen && searchInput !== searchQuery) {
        setSearchQuery(searchInput);
        setRituals([]);
        setCurrentPage(0);
        fetchRituals(0, searchInput);
      }
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchInput, isOpen, searchQuery, fetchRituals]);

  const loadMore = useCallback(() => {
    if (pagination?.hasNext && !isLoadingMore && !isLoading) {
      fetchRituals(currentPage + 1, searchQuery, true);
    }
  }, [pagination, isLoadingMore, isLoading, currentPage, searchQuery, fetchRituals]);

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

  const clearSearch = () => {
    setSearchInput('');
  };

  const handleRitualClick = (ritual: RitualType) => {
    if (onViewRitualDetails) {
      onViewRitualDetails(ritual);
    }
  };

  const handleBookRitual = (ritual: RitualType, e: React.MouseEvent) => {
    e.stopPropagation();
    onClose();
    onSelectRitual(ritual);
  };

  const formatDuration = (hours: number) => {
    if (hours < 1) {
      return `${Math.round(hours * 60)} mins`;
    }
    return hours === 1 ? '1 hr' : `${hours} hrs`;
  };

  const handleImageError = (ritualId: string) => {
    setImageErrors(prev => new Set(prev).add(ritualId));
  };

  const displayLoading = externalLoading || isLoading;
  const totalItems = pagination?.totalItems || rituals.length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[85vh] p-0 overflow-hidden gap-0 flex flex-col [&>button]:hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b bg-white flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold text-gray-900">
                  All Rituals
                </DialogTitle>
                <p className="text-sm text-gray-500">
                  {totalItems} rituals available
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
                placeholder="Search rituals by name, category..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-11 pr-10 py-2.5 w-full bg-white border border-gray-200 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:border-orange-300 focus:ring-1 focus:ring-orange-100"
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

        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-4 bg-gray-50">
          {displayLoading && rituals.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
              <span className="ml-3 text-gray-500">Loading rituals...</span>
            </div>
          ) : rituals.length === 0 ? (
            <div className="text-center py-16">
              <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">
                {searchInput ? 'No rituals match your search' : 'No rituals available'}
              </p>
              {searchInput && (
                <button
                  onClick={clearSearch}
                  className="text-orange-500 mt-2 text-sm hover:underline"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rituals.map((ritual) => {
                const hasImage = ritual.thumbnailUrl || ritual.imageUrl;
                const imageUrl = ritual.thumbnailUrl || ritual.imageUrl;
                const showDefault = !hasImage || imageErrors.has(ritual.id) || !imageUrl;

                return (
                  <div
                    key={ritual.id}
                    className="bg-slate-50/80 rounded-xl border border-gray-200 shadow-md overflow-hidden hover:shadow-xl hover:border-orange-300 hover:bg-white transition-all"
                  >
                    <div className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex-shrink-0">
                          {showDefault ? (
                            <DefaultRitualThumbnail
                              name={ritual.name}
                              className="w-12 h-12"
                            />
                          ) : (
                            <img
                              src={imageUrl!}
                              alt={ritual.name}
                              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                              onError={() => handleImageError(ritual.id)}
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 text-sm truncate">
                            {ritual.name}
                          </h4>
                          {ritual.category?.name && (
                            <Badge className="bg-orange-100 text-orange-700 border-0 text-[10px] px-1.5 py-0 mt-0.5">
                              {ritual.category.name}
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <Clock className="w-3 h-3 text-gray-400" />
                          <span>{formatDuration(ritual.durationHours)}</span>
                        </div>
                        <span className="text-sm font-bold text-orange-600 flex items-center">
                          <IndianRupee className="w-3 h-3" />
                          {ritual.baseCost.toLocaleString()}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleRitualClick(ritual)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-gray-600 hover:text-gray-800 bg-white hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View
                        </button>
                        <button
                          onClick={(e) => handleBookRitual(ritual, e)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors"
                        >
                          <CalendarDays className="w-3.5 h-3.5" />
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
              <Loader2 className="w-5 h-5 text-orange-400 animate-spin" />
              <span className="ml-2 text-sm text-gray-500">Loading more...</span>
            </div>
          )}
          {!pagination?.hasNext && rituals.length > 0 && (
            <p className="text-center text-sm text-gray-400 py-4">
              Showing all {totalItems} rituals
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewAllRitualsModal;
