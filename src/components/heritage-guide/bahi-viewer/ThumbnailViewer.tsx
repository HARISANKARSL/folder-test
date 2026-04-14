import React, { useState, useCallback, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Loader2, Search, SearchX, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import type { BahiBook, PageSearchResult } from './BahiViewerLayout';
import type { DocumentDetail } from '@/api/documentMasterService';

// Book info for sidebar
export interface SidebarBookInfo {
  document_name: string;
  master_id: string;
}

interface ThumbnailViewerProps {
  bahi: BahiBook;
  onPageSelect: (page: number) => void;
  onFlipbookOpen?: (page: number) => void;
  filteredPages?: number[];
  pagesData?: any[]; // Array of page objects from API
  getPageThumbnailUrl?: (pageNumber: number) => string;
  searchResults?: DocumentDetail[];
  groupedSearchResults?: PageSearchResult[];
  isSearching?: boolean;
  searchQuery?: string;
  searchNotFound?: boolean;
  totalSearchEntries?: number;
  totalPagesFromApi?: number; // Total pages count from API response
  searchCurrentPage?: number;
  searchTotalPages?: number;
  searchHasNext?: boolean;
  searchHasPrevious?: boolean;
  onSearchPageChange?: (page: number) => void;
  // Grid pagination props (API-based with cursor like AdvancedSearch)
  gridCurrentPage?: number;
  gridTotalPages?: number;
  gridHasNext?: boolean;
  gridHasPrevious?: boolean;
  onGridPageChange?: (direction: 'next' | 'prev' | 'initial') => void;
  isLoadingGrid?: boolean;
  totalGridItems?: number;
  hasActiveFilters?: boolean; // Indicates if filters are applied (even without searchQuery)
  // Left sidebar books list props
  sidebarBooks?: SidebarBookInfo[];
  isLoadingSidebarBooks?: boolean;
  selectedBookId?: string;
  onSelectBook?: (book: SidebarBookInfo) => void;
  showSidebar?: boolean;
}

export const ThumbnailViewer: React.FC<ThumbnailViewerProps> = ({
  bahi,
  onPageSelect,
  onFlipbookOpen,
  filteredPages,
  pagesData = [],
  getPageThumbnailUrl,
  searchResults = [],
  groupedSearchResults = [],
  isSearching = false,
  searchQuery = '',
  searchNotFound = false,
  totalSearchEntries = 0,
  totalPagesFromApi = 0,
  searchCurrentPage = 1,
  searchTotalPages = 1,
  searchHasNext = false,
  searchHasPrevious = false,
  onSearchPageChange,
  // Grid pagination props (API-based)
  gridCurrentPage = 1,
  gridTotalPages = 1,
  gridHasNext = false,
  gridHasPrevious = false,
  onGridPageChange,
  isLoadingGrid = false,
  totalGridItems = 0,
  hasActiveFilters = false,
  // Left sidebar books list props
  sidebarBooks = [],
  isLoadingSidebarBooks = false,
  selectedBookId,
  onSelectBook,
  showSidebar = false
}) => {
  // Track failed images to prevent retry
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);

  const handleImageError = useCallback((pageNum: number, imageUrl: string, event: any) => {
    console.error(`[ThumbnailViewer] Failed to load image for page ${pageNum}`, {
      pageNumber: pageNum,
      imageUrl: imageUrl,
      timestamp: new Date().toISOString()
    });
    setFailedImages(prev => new Set(prev).add(pageNum));
  }, []);

  const getImageSrc = useCallback((pageNum: number) => {
    // First check if we have a thumbnail URL from grouped search results (filter results)
    const pageResult = groupedSearchResults.find(r => r.pageNumber === pageNum);
    if (pageResult?.thumbnailUrl) {
      return pageResult.thumbnailUrl;
    }
    // Otherwise use the page thumbnail URL from pagesData
    return getPageThumbnailUrl ? getPageThumbnailUrl(pageNum) : "";
  }, [getPageThumbnailUrl, groupedSearchResults]);

  // Get match count for a specific page from grouped results
  const getPageMatchCount = useCallback((pageNum: number): number => {
    const pageResult = groupedSearchResults.find(r => r.pageNumber === pageNum);
    return pageResult?.matchCount || 0;
  }, [groupedSearchResults]);

  // Check if page has search results
  const pageHasResults = useCallback((pageNum: number): boolean => {
    return getPageMatchCount(pageNum) > 0;
  }, [getPageMatchCount]);

  // Check if page is text type - only when type is explicitly 'text'
  const isTextTypePage = useCallback((pageNum: number): boolean => {
    const pageResult = groupedSearchResults.find(r => r.pageNumber === pageNum);
    if (!pageResult) return false;
    // Check if first document in results has type === 'text'
    return pageResult.results?.[0]?.type === 'text';
  }, [groupedSearchResults]);

  // Get text data for text type pages
  const getTextData = useCallback((pageNum: number): string => {
    const pageResult = groupedSearchResults.find(r => r.pageNumber === pageNum);
    return pageResult?.results?.[0]?.data || '';
  }, [groupedSearchResults]);

  // Generate page numbers - show all if no filters, or filtered pages
  // Use pagesData length if available, otherwise use bahi.totalPages
  const totalAvailablePages = pagesData.length > 0 ? pagesData.length : bahi.totalPages;
  const availablePages = useMemo(() =>
    Array.from({ length: totalAvailablePages }, (_, i) => i + 1),
    [totalAvailablePages]
  );

  // Check if filter is active (filteredPages array is defined, even if empty)
  const isFilterActive = filteredPages !== undefined;

  // Check if filter returned no results (filter is active but array is empty)
  const filterHasNoResults = isFilterActive && filteredPages.length === 0;

  const allPageNumbers = filteredPages && filteredPages.length > 0
    ? filteredPages
    : (isFilterActive ? [] : availablePages); // If filter active but empty, keep empty; otherwise show all

  // Check if we're showing filtered results (search with filters active and has results)
  const isShowingFilteredResults = filteredPages && filteredPages.length > 0 && searchQuery;

  // For grid view, pages come from parent (API paginated)
  // For search results, use allPageNumbers directly
  const visiblePageNumbers = allPageNumbers;

  // Handle grid pagination - calls API via parent callback with direction (like AdvancedSearch)
  const handleNextGridPage = () => {
    if (gridHasNext && onGridPageChange) {
      containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      onGridPageChange('next');
    }
  };

  const handlePreviousGridPage = () => {
    if (gridHasPrevious && onGridPageChange) {
      containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      onGridPageChange('prev');
    }
  };

  return (
    <div className="flex h-full w-full bg-white relative">
      {/* Left Sidebar - Books List */}
      {showSidebar && (
        <div className="w-72 border-r bg-white flex flex-col flex-shrink-0">
          <div className="p-4 border-b bg-gray-50">
            <h3 className="font-semibold text-sm text-gray-700">
              Books
              {sidebarBooks.length > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {sidebarBooks.length}
                </Badge>
              )}
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {isLoadingSidebarBooks ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : sidebarBooks.length > 0 ? (
              sidebarBooks.map((book, index) => (
                <div
                  key={`${book.master_id}-${index}`}
                  className={`p-3 rounded-lg cursor-pointer transition-all ${
                    selectedBookId === book.master_id
                      ? 'bg-teal-100 border-2 border-teal-500'
                      : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                  }`}
                  onClick={() => onSelectBook?.(book)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      selectedBookId === book.master_id
                        ? 'bg-teal-200'
                        : 'bg-white'
                    }`}>
                      <BookOpen className={`h-5 w-5 ${
                        selectedBookId === book.master_id
                          ? 'text-teal-700'
                          : 'text-gray-500'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${
                        selectedBookId === book.master_id
                          ? 'text-teal-800'
                          : 'text-gray-700'
                      }`}>
                        {book.document_name}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500 text-sm">
                No books found
              </div>
            )}
          </div>
        </div>
      )}

      {/* Right Side - Existing Content */}
      <div className="flex flex-col flex-1 h-full relative">
        {/* Loading overlay when searching or loading grid */}
        {(isSearching || isLoadingGrid) && (
          <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 flex items-center gap-3">
              <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
              <span className="text-sm font-medium">{isSearching ? 'Searching...' : 'Loading pages...'}</span>
            </div>
          </div>
        )}

        <div className="px-6 py-5 border-b bg-white">
          <div className="flex items-center gap-3">
            <h3 className="text-xl font-semibold">{bahi.title}</h3>
            {/* Show actual page count - use filteredPages length when filters active, otherwise bahi.totalPages */}
            {(() => {
              const actualPageCount = (filteredPages && filteredPages.length > 0)
                ? filteredPages.length
                : (groupedSearchResults && groupedSearchResults.length > 0)
                  ? groupedSearchResults.length
                  : bahi.totalPages;
              return actualPageCount > 0 && (
                <span className="px-3 py-1 rounded-full bg-teal-600 text-white text-sm font-medium">
                  {actualPageCount} pages found
                </span>
              );
            })()}
          </div>
        </div>

        <div ref={containerRef} className="flex-1 overflow-y-auto p-4 bg-white">
        {/* Not Found Message - show when no results from search/filter */}
        {(searchNotFound || (visiblePageNumbers.length === 0 && !isLoadingGrid)) && (searchQuery || hasActiveFilters) && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-gray-100 p-4 mb-4">
              <SearchX className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Results Found</h3>
            <p className="text-muted-foreground text-center max-w-md">
              {searchQuery ? (
                <>No pages found matching "<span className="font-medium">{searchQuery}</span>" in this book.</>
              ) : (
                <>No pages found matching the selected filters in this book.</>
              )}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Try different search terms or clear the filters.
            </p>
          </div>
        )}

        {/* Thumbnail Grid - Properly aligned */}
        {!searchNotFound && visiblePageNumbers.length > 0 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-4">
            {visiblePageNumbers.map((pageNum) => {
              const hasResults = pageHasResults(pageNum);
              const matchCount = getPageMatchCount(pageNum);

              return (
                <div
                  key={pageNum}
                  className="group cursor-pointer"
                  onClick={() => onFlipbookOpen?.(pageNum)}
                >
                  {/* Thumbnail container with fixed aspect ratio */}
                  <div className={`relative aspect-[3/4] bg-white border-2 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 ${
                    hasResults && searchQuery
                      ? 'border-teal-500 ring-2 ring-teal-200'
                      : 'border-border hover:border-primary'
                  }`}>
                    {isTextTypePage(pageNum) ? (
                      /* Text type page - show document icon placeholder */
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 text-slate-700 p-3 group-hover:scale-105 transition-transform duration-200">
                        <FileText className="h-10 w-10 mb-2 text-slate-500" />
                        <div className="text-xs font-medium text-center mb-1">Text Document</div>
                        {/* <div className="text-[10px] text-slate-600/70 text-center line-clamp-3 px-1">
                          {getTextData(pageNum).substring(0, 80)}
                          {getTextData(pageNum).length > 80 ? '...' : ''}
                        </div> */}
                      </div>
                    ) : failedImages.has(pageNum) ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-500 text-xs p-2 text-center">
                        <div className="text-red-500 mb-1">⚠</div>
                        <div>Unable to load</div>
                      </div>
                    ) : (
                      <img
                        src={getImageSrc(pageNum)}
                        alt={`Page ${pageNum}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        loading="lazy"
                        onError={(e) => {
                          handleImageError(pageNum, e.currentTarget.src, e);
                        }}
                      />
                    )}

                    {/* Match count badge - circular badge with count */}
                    {hasResults && searchQuery && matchCount > 0 && (
                      <div className="absolute top-2 right-2">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-teal-600 text-white shadow-lg font-bold text-sm">
                          {matchCount >= 100 ? '100+' : matchCount}
                        </div>
                      </div>
                    )}

                    {/* Highlight overlay on hover for search results */}
                    {hasResults && searchQuery && (
                      <div className="absolute inset-0 bg-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </div>

                  {/* Action buttons below thumbnail - aligned in a row */}
                  <div className="flex items-center gap-1 mt-2">
                    {/* Page number badge */}
                    <span className={`px-2 py-1 rounded text-xs font-medium min-w-[24px] text-center ${
                      hasResults && searchQuery
                        ? 'bg-teal-600 text-white'
                        : 'bg-primary text-primary-foreground'
                    }`}>
                      {pageNum}
                    </span>
                    {/* Combined Flipbook View button */}
                    {onFlipbookOpen && (
                      <Button
                        variant="default"
                        size="sm"
                        className="flex-1 text-xs h-7 px-2 gap-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          onFlipbookOpen(pageNum);
                        }}
                      >
                        <BookOpen className="h-3 w-3" />
                        View
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {allPageNumbers.length === 0 && !searchNotFound && !searchQuery && !isLoadingGrid && !hasActiveFilters && !isSearching && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No pages available</p>
          </div>
        )}

        {/* Add bottom padding to account for fixed pagination */}
        {((isShowingFilteredResults && onSearchPageChange) || (!isShowingFilteredResults && !searchNotFound && allPageNumbers.length > 0 && onGridPageChange)) && (
          <div className="h-20" />
        )}
        </div>

        {/* Fixed Bottom Pagination - Search Results */}
        {isShowingFilteredResults && onSearchPageChange && (
          <div className="absolute bottom-0 left-0 right-0 bg-white border-t shadow-lg z-40">
            <div className="flex items-center justify-center gap-2 py-3 px-4">
              {(searchHasPrevious || searchCurrentPage > 1) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSearchPageChange(searchCurrentPage - 1)}
                  disabled={isSearching || searchCurrentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
              )}

              <span className="text-sm text-muted-foreground px-2">
                Page {searchCurrentPage} of {searchTotalPages} • {totalSearchEntries} results found
              </span>

              {(searchHasNext || searchCurrentPage < searchTotalPages) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSearchPageChange(searchCurrentPage + 1)}
                  disabled={isSearching || searchCurrentPage >= searchTotalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Fixed Bottom Pagination - Grid View */}
        {!isShowingFilteredResults && !searchNotFound && allPageNumbers.length > 0 && onGridPageChange && (
          <div className="absolute bottom-0 left-0 right-0 bg-white border-t shadow-lg z-40">
            <div className="flex items-center justify-center gap-2 py-3 px-4">
              {(gridHasPrevious || gridCurrentPage > 1) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreviousGridPage}
                  disabled={isLoadingGrid || gridCurrentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
              )}

              <span className="text-sm text-muted-foreground px-2">
                Page {gridCurrentPage} of {gridTotalPages} • {hasActiveFilters ? `${totalGridItems} entries found` : `${bahi.totalPages} pages`}
              </span>

              {(gridHasNext || gridCurrentPage < gridTotalPages) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNextGridPage}
                  disabled={isLoadingGrid || gridCurrentPage >= gridTotalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
