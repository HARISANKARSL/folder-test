import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCw,
  BookOpen,
  Loader2
} from 'lucide-react';
import type { BahiBook, Highlight } from './BahiViewerLayout';
import type { DocumentDetail } from '@/api/documentMasterService';

interface PageViewerProps {
  bahi: BahiBook;
  highlights: Highlight[];
  currentPage: number;
  onNextPage: () => void;
  onPrevPage: () => void;
  onGoToPage: (page: number) => void;
  onSelectEntry: (entry: Highlight) => void;
  onBackToThumbnails?: () => void;
  onBackToBooks?: () => void;
  onFlipbookOpen?: (page: number) => void;
  getPageImageUrl?: (pageNumber: number) => string;
  searchResults?: DocumentDetail[];
  isSearching?: boolean;
  searchQuery?: string;
}

export const PageViewer: React.FC<PageViewerProps> = ({
  bahi,
  highlights,
  currentPage,
  onNextPage,
  onPrevPage,
  onGoToPage,
  onSelectEntry,
  onBackToThumbnails,
  onBackToBooks,
  onFlipbookOpen,
  getPageImageUrl,
  searchResults = [],
  isSearching = false,
  searchQuery = ''
}) => {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pageInput, setPageInput] = useState(currentPage.toString());
  const viewerRef = useRef<HTMLDivElement>(null);

  // Track failed images to prevent retry
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  // Check if current page has search results
  const currentPageResults = useMemo(() => {
    return searchResults.filter(r => parseInt(r.image_no, 10) === currentPage);
  }, [searchResults, currentPage]);

  const hasSearchResults = currentPageResults.length > 0;

  const handleImageError = (pageNum: number, imageUrl: string) => {
    console.error(`[PageViewer] Failed to load image for page ${pageNum}`, {
      pageNumber: pageNum,
      imageUrl: imageUrl,
      timestamp: new Date().toISOString()
    });
    setFailedImages(prev => new Set(prev).add(pageNum));
  };

  const getImageSrc = (pageNum: number) => {
    // Use real image URL from API
    return getPageImageUrl ? getPageImageUrl(pageNum) : "";
  };

  useEffect(() => {
    setPageInput(currentPage.toString());

    // Log which image URL is being loaded
    const imageUrl = getImageSrc(currentPage);
    console.log(`[PageViewer] Loading page ${currentPage}:`, {
      pageNumber: currentPage,
      imageUrl: imageUrl,
      isFullSize: imageUrl.includes('_thumb') ? 'NO - Using thumbnail!' : 'YES - Using full size',
      urlType: imageUrl.includes('s3_image_url') || !imageUrl.includes('_thumb') ? 'Full Size (s3_image_url)' : 'Thumbnail (s3_thumb_url)'
    });
  }, [currentPage]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.2, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.2, 0.5));
  const handleRotate = () => setRotation(prev => (prev + 90) % 360);

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPageInput(e.target.value);
  };

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const page = parseInt(pageInput, 10);
    if (!isNaN(page)) {
      onGoToPage(page);
    } else {
      setPageInput(currentPage.toString());
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      onPrevPage();
    } else if (e.key === 'ArrowRight') {
      onNextPage();
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex flex-col w-full h-full">
      {/* Page Navigation with Zoom/Rotate Controls on the right */}
      <div className="flex items-center justify-between px-6 py-3 border-b bg-background/50">
        {/* Left spacer for centering */}
        <div className="w-48"></div>

        {/* Center - Page Navigation */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onPrevPage}
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>

          <form onSubmit={handlePageInputSubmit} className="flex items-center gap-2">
            <span className="text-sm font-medium">Page</span>
            <Input
              value={pageInput}
              onChange={handlePageInputChange}
              className="w-16 text-center h-9"
              onBlur={() => setPageInput(currentPage.toString())}
            />
            <span className="text-sm text-muted-foreground">of {bahi.totalPages}</span>
          </form>

          <Button
            variant="ghost"
            size="icon"
            onClick={onNextPage}
            disabled={currentPage >= bahi.totalPages}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        {/* Right - Zoom/Rotate Controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleZoomOut}
            disabled={zoom <= 0.5}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Badge variant="outline" className="px-3 text-black min-w-[60px] justify-center">
            {Math.round(zoom * 100)}%
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={handleZoomIn}
            disabled={zoom >= 3}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>

          <Button variant="outline" size="sm" onClick={handleRotate}>
            <RotateCw className="h-4 w-4" />
          </Button>

          {onFlipbookOpen && (
            <Button
              variant="default"
              size="sm"
              onClick={() => onFlipbookOpen(currentPage)}
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Flipbook
            </Button>
          )}
        </div>
      </div>

      {/* Page Viewer - Full Space with scroll support for zoomed images */}
      <div
        ref={viewerRef}
        className="flex-1 overflow-auto bg-gray-100"
        style={{
          // Allow scrolling in both directions when zoomed
          overflowX: zoom > 1 ? 'auto' : 'hidden',
          overflowY: 'auto'
        }}
      >
        <div
          className="relative flex items-start justify-center min-h-full p-4"
          style={{
            // Ensure the container can expand to fit zoomed content
            minWidth: zoom > 1 ? `${zoom * 100}%` : '100%'
          }}
        >
          {/* Bahi Page Image or Error */}
          {failedImages.has(currentPage) ? (
            <div className="w-full max-w-3xl min-h-[500px] flex flex-col items-center justify-center bg-white rounded-lg shadow-lg text-gray-600 p-8">
              <div className="text-red-500 text-5xl mb-4">⚠</div>
              <div className="text-xl font-semibold mb-2">Unable to load page</div>
              <div className="text-sm text-gray-500">The page image could not be loaded</div>
              <div className="text-xs text-gray-400 mt-2">Check console for details</div>
            </div>
          ) : (
            <div
              className="relative bg-white shadow-xl rounded-lg overflow-hidden"
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                transformOrigin: 'top center',
                transition: 'transform 0.2s ease-out',
                marginBottom: zoom > 1 ? `${(zoom - 1) * 50}%` : 0
              }}
            >
              <img
                src={getImageSrc(currentPage)}
                alt={`Bahi Page ${currentPage}`}
                className="block w-auto h-auto max-w-none"
                style={{
                  maxHeight: zoom <= 1 ? 'calc(100vh - 200px)' : 'none',
                  minHeight: '60vh'
                }}
                draggable={false}
                onError={(e) => {
                  handleImageError(currentPage, e.currentTarget.src);
                }}
              />

              {/* Highlight Overlays - positioned relative to image */}
              {highlights.map((highlight) => (
                <button
                  key={highlight.id}
                  className="absolute border-2 border-accent bg-[#468b78]/20 rounded-sm animate-pulse hover:bg-[#468b78]/40 transition-colors cursor-pointer"
                  style={{
                    top: highlight.top,
                    left: highlight.left,
                    width: highlight.width,
                    height: highlight.height,
                  }}
                  onClick={() => onSelectEntry(highlight)}
                  title={`Click to view details for ${highlight.name}`}
                />
              ))}

              {/* Search Result Highlight Overlay - shows when search matches this page */}
              {hasSearchResults && searchQuery && (
                <div className="absolute inset-0 pointer-events-none">
                  {/* Glowing border effect */}
                  <div className="absolute inset-0 border-4 border-teal-500 rounded-lg animate-pulse opacity-60" />

                  {/* Search match indicator badge */}
                  <div className="absolute top-4 right-4 pointer-events-auto">
                    <Badge className="bg-teal-600 text-white px-3 py-1 shadow-lg">
                      {currentPageResults.length} match{currentPageResults.length > 1 ? 'es' : ''} found
                    </Badge>
                  </div>

                  {/* Show matched data at bottom */}
                  <div className="absolute bottom-4 left-4 right-4 pointer-events-auto">
                    <div className="bg-white/95 backdrop-blur rounded-lg shadow-lg p-3 max-h-32 overflow-y-auto">
                      <div className="text-xs font-medium text-teal-700 mb-2">
                        Search results for "{searchQuery}":
                      </div>
                      <div className="space-y-1">
                        {currentPageResults.slice(0, 3).map((result, idx) => (
                          <div key={idx} className="text-xs text-gray-700 flex flex-wrap gap-2">
                            {result.given_name && (
                              <span className="bg-yellow-100 px-1.5 py-0.5 rounded">
                                {result.given_name} {result.surname || ''}
                              </span>
                            )}
                            {result.gotra && (
                              <span className="bg-blue-100 px-1.5 py-0.5 rounded">
                                Gotra: {result.gotra}
                              </span>
                            )}
                            {result.district && (
                              <span className="bg-green-100 px-1.5 py-0.5 rounded">
                                {result.district}
                              </span>
                            )}
                          </div>
                        ))}
                        {currentPageResults.length > 3 && (
                          <div className="text-xs text-gray-500">
                            +{currentPageResults.length - 3} more matches
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Loading overlay when searching */}
      {isSearching && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 flex items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
            <span className="text-sm font-medium">Searching...</span>
          </div>
        </div>
      )}
    </div>
  );
};