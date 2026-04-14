import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Search,
  X,
  Loader2,
  Eye,
  Mail,
} from "lucide-react";
import { heritageUserService, HeritageUser, Pagination } from "@/api/heritageUserService";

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
    <div className={`${bgColor} ${className} flex items-center justify-center text-white font-bold rounded-full`}>
      {initials}
    </div>
  );
};

interface ViewAllGuidesModalProps {
  isOpen: boolean;
  onClose: () => void;
  guides?: HeritageUser[];
  isLoading?: boolean;
  onSelectGuide: (guide: HeritageUser) => void;
}

const PAGE_SIZE = 12;

const ViewAllGuidesModal: React.FC<ViewAllGuidesModalProps> = ({
  isOpen,
  onClose,
  guides: initialGuides,
  isLoading: externalLoading = false,
  onSelectGuide,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const [guides, setGuides] = useState<HeritageUser[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchGuides = useCallback(async (page: number, search: string, append: boolean = false) => {
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await heritageUserService.getHeritageUsers({
        page,
        size: PAGE_SIZE,
        search: search || undefined,
      });

      if (response.status === 'SUCCESS' && response.data) {
        const activeUsers = response.data.filter((user: HeritageUser) => !user.isDisabled && !user.isDeleted);
        if (append) {
          setGuides(prev => [...prev, ...activeUsers]);
        } else {
          setGuides(activeUsers);
        }
        setPagination(response.pagination);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error('Error fetching guides:', error);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setGuides([]);
      setCurrentPage(0);
      setPagination(null);
      setSearchInput('');
      setSearchQuery('');
      fetchGuides(0, '');
    }
  }, [isOpen, fetchGuides]);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      if (isOpen && searchInput !== searchQuery) {
        setSearchQuery(searchInput);
        setGuides([]);
        setCurrentPage(0);
        fetchGuides(0, searchInput);
      }
    }, 500);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchInput, isOpen, searchQuery, fetchGuides]);

  const loadMore = useCallback(() => {
    if (pagination?.hasNext && !isLoadingMore && !isLoading) {
      fetchGuides(currentPage + 1, searchQuery, true);
    }
  }, [pagination, isLoadingMore, isLoading, currentPage, searchQuery, fetchGuides]);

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

  const handleImageError = (guideId: string) => {
    setImageErrors(prev => new Set(prev).add(guideId));
  };

  const clearSearch = () => {
    setSearchInput('');
  };

  const handleViewDetails = (guide: HeritageUser) => {
    onSelectGuide(guide);
  };

  const displayLoading = externalLoading || isLoading;
  const totalItems = pagination?.totalItems || guides.length;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[85vh] p-0 overflow-hidden gap-0 flex flex-col [&>button]:hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b bg-white flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <User className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <DialogTitle className="text-lg font-semibold text-gray-900">
                  All Heritage Guides
                </DialogTitle>
                <p className="text-sm text-gray-500">
                  {totalItems} guides available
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
                placeholder="Search guides by name, religion..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-11 pr-10 py-2.5 w-full bg-white border border-gray-200 rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:border-amber-300 focus:ring-1 focus:ring-amber-100"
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
          {displayLoading && guides.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
              <span className="ml-3 text-gray-500">Loading guides...</span>
            </div>
          ) : guides.length === 0 ? (
            <div className="text-center py-16">
              <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">
                {searchInput ? 'No guides match your search' : 'No guides available'}
              </p>
              {searchInput && (
                <button
                  onClick={clearSearch}
                  className="text-amber-500 mt-2 text-sm hover:underline"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {guides.map((guide) => {
                const hasProfilePic = guide.profilePicPresignedUrl || guide.profilePicThumbnailPresignedUrl;
                const profilePicUrl = guide.profilePicThumbnailPresignedUrl || guide.profilePicPresignedUrl;
                const showDefaultAvatar = !hasProfilePic || imageErrors.has(guide.id) || !profilePicUrl;

                return (
                  <div
                    key={guide.id}
                    className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md hover:border-amber-200 transition-all"
                  >
                    <div className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="relative flex-shrink-0">
                          {showDefaultAvatar ? (
                            <DefaultAvatar
                              name={guide.name}
                              className="w-12 h-12 text-sm"
                            />
                          ) : (
                            <img
                              src={profilePicUrl!}
                              alt={guide.name}
                              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                              onError={() => handleImageError(guide.id)}
                            />
                          )}
                          {guide.isWorking && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 text-sm truncate">
                            {guide.title ? `${guide.title} ` : ''}{guide.name}
                          </h4>
                          {guide.religion && guide.religion !== 'None' && (
                            <Badge className="bg-amber-100 text-amber-700 border-0 text-[10px] px-1.5 py-0 mt-0.5">
                              {guide.religion}
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5 mb-3">
                        <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">
                          Heritage Guide
                        </p>
                        {guide.email && (
                          <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Mail className="w-3 h-3 text-gray-400" />
                            <span className="truncate">{guide.email}</span>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleViewDetails(guide)}
                        className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-amber-600 hover:text-amber-700 hover:bg-amber-50 border border-amber-200 rounded-lg transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {pagination?.hasNext && !displayLoading && (
            <div ref={loaderRef} className="flex items-center justify-center py-6">
              <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
              <span className="ml-2 text-sm text-gray-500">Loading more...</span>
            </div>
          )}
          {!pagination?.hasNext && guides.length > 0 && (
            <p className="text-center text-sm text-gray-400 py-4">
              Showing all {totalItems} guides
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewAllGuidesModal;
