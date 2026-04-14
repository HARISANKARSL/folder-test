import React, { useState, useRef, useEffect, forwardRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ChevronLeft,
  ChevronRight,
  X,
  BookOpen,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Info,
  FileText
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { BahiBook, Highlight } from './BahiViewerLayout';

// Page details document structure from API
export interface PageDocument {
  _id?: string;
  master_id?: string;
  document_name?: string;
  zip_name?: string;
  feature?: string;
  purohit_id?: string;
  purohit_name?: string;
  image_no?: string;
  document_name_field?: string;
  document_number?: string;
  folio_number?: string;
  s3_image_thumb?: string;
  s3_image?: string;
  score?: number;
  // Additional fields from API
  district?: string;
  tehsil?: string;
  station?: string;
  postoffice?: string;
  pincode?: string;
  village_city?: string;
  place?: string;
  kul_devta?: string;
  gotra?: string;
  caste?: string;
  sub_caste?: string;
  given_name?: string;
  surname?: string;
  relation?: string;
  family_id?: string;
  gender?: string;
  date_of_ritual?: string;
  ritual_name_1?: string;
  whose_ritual_1?: string;
  ritual_name_2?: string;
  whose_ritual_2?: string;
  contact_number_1?: string;
  contact_number_2?: string;
}

export interface PageDetails {
  image_no: string;
  documents: PageDocument[];
}

// Page type info for text-type pages
export interface PageTypeInfo {
  pageNumber: number;
  type?: string; // 'text' | 'image'
  data?: string; // Text content when type is 'text' (legacy single entry)
  dataEntries?: string[]; // All text entries when type is 'text' (multiple entries)
}

interface FlipbookViewerProps {
  bahi: BahiBook;
  highlights: Highlight[];
  currentPage: number;
  onSelectEntry: (entry: Highlight) => void;
  onClose: () => void;
  getPageImageUrl: (pageNumber: number) => string;
  pageDetailsData?: PageDetails[]; // Array of page details from API
  pageTypeInfo?: PageTypeInfo[]; // Type info for text-type pages
}

// Page component for react-pageflip
interface PageProps {
  pageNumber: number;
  imageUrl: string;
  isTextType?: boolean;
  textData?: string;
  textDataEntries?: string[]; // Multiple text entries for this page
}

const Page = forwardRef<HTMLDivElement, PageProps>(
  ({ pageNumber, imageUrl, isTextType = false, textData = '', textDataEntries = [] }, ref) => {
    const [imageError, setImageError] = React.useState(false);

    const handleImageError = (url: string) => {
      console.error(`[FlipbookViewer] Failed to load image for page ${pageNumber}`, {
        pageNumber: pageNumber,
        imageUrl: url,
        timestamp: new Date().toISOString()
      });
      setImageError(true);
    };

    // Get all entries to display - prefer array, fallback to single
    const allEntries = textDataEntries.length > 0 ? textDataEntries : (textData ? [textData] : []);

    // Text type page - render white canvas with all entries using handwritten font
    if (isTextType) {
      return (
        <div ref={ref} className="page-content">
          {/* Import Google Handwritten Font */}
          <link
            href="https://fonts.googleapis.com/css2?family=Kalam:wght@300;400;700&display=swap"
            rel="stylesheet"
          />
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              padding: '16px',
              boxSizing: 'border-box',
              overflow: 'hidden'
            }}
          >
            {/* Paper with ruled lines background */}
            <div
              style={{
                flex: 1,
                backgroundColor: '#ffffff',
                borderRadius: '4px',
                boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.1)',
                padding: '16px',
                overflow: 'auto',
                border: '1px solid #e5e5e5',
                backgroundImage: 'repeating-linear-gradient(transparent, transparent 27px, #e5e5e5 27px, #e5e5e5 28px)'
              }}
            >
              {allEntries.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {allEntries.map((entry, index) => (
                    <div
                      key={index}
                      style={{
                        fontFamily: "'Kalam', cursive",
                        fontSize: '14px',
                        lineHeight: '28px',
                        color: '#1a365d',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word'
                      }}
                    >
                      {entry}
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  style={{
                    fontFamily: "'Kalam', cursive",
                    fontSize: '14px',
                    lineHeight: '28px',
                    color: '#6b7280',
                    textAlign: 'center',
                    paddingTop: '40px'
                  }}
                >
                  No text data available
                </div>
              )}
            </div>
          </div>
          <div className="page-number">{pageNumber}</div>
        </div>
      );
    }

    // If no image URL or URL is null/invalid, show text placeholder
    if (!imageUrl || imageUrl === 'null' || imageUrl === 'undefined' || imageUrl.endsWith('/null')) {
      return (
        <div ref={ref} className="page-content">
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              padding: '24px',
              boxSizing: 'border-box'
            }}
          >
            <div
              style={{
                flex: 1,
                backgroundColor: 'white',
                borderRadius: '4px',
                boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.1)',
                padding: '24px',
                overflow: 'auto',
                border: '1px solid #e5e5e5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {textData ? (
                <div
                  style={{
                    fontFamily: "'Noto Sans Devanagari', 'Tiro Devanagari Hindi', Georgia, serif",
                    fontSize: '18px',
                    lineHeight: '2',
                    color: '#1f2937',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    width: '100%'
                  }}
                >
                  {textData}
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: '#6b7280' }}>
                  <div style={{ fontSize: '48px', marginBottom: '12px' }}>📄</div>
                  <div style={{ fontSize: '14px', fontWeight: 500 }}>Text Document</div>
                  <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>Page {pageNumber}</div>
                </div>
              )}
            </div>
          </div>
          <div className="page-number">{pageNumber}</div>
        </div>
      );
    }

    return (
      <div ref={ref} className="page-content">
        {imageError ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-200 text-gray-700">
            <div className="text-red-500 text-4xl mb-3">⚠</div>
            <div className="text-sm font-semibold mb-1">Unable to load page</div>
            <div className="text-xs text-gray-500">Page {pageNumber}</div>
          </div>
        ) : (
          <img
            src={imageUrl}
            alt={`Page ${pageNumber}`}
            onError={(e) => {
              handleImageError(e.currentTarget.src);
            }}
          />
        )}
        {!imageError && <div className="page-number">{pageNumber}</div>}
      </div>
    );
  }
);

Page.displayName = 'Page';

export const FlipbookViewer: React.FC<FlipbookViewerProps> = ({
  bahi,
  highlights,
  currentPage: initialPage,
  onSelectEntry,
  onClose,
  getPageImageUrl,
  pageDetailsData = [],
  pageTypeInfo = []
}) => {
  const flipBookRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(initialPage - 1); // 0-indexed for flipbook
  const [zoomLevel, setZoomLevel] = useState(1.5); // Start at 150% zoom
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [showDetails, setShowDetails] = useState(false); // Details drawer state
  const totalPages = bahi.totalPages;

  // Get current page details - use array index since pageDetailsData is in same order as flipbook pages
  const getCurrentPageDetails = (): PageDetails | null => {
    // pageDetailsData array is in the same order as the pages shown in flipbook
    // currentPage is 0-indexed from flipbook, so use directly as index
    if (pageDetailsData && pageDetailsData.length > 0 && currentPage < pageDetailsData.length) {
      return pageDetailsData[currentPage];
    }
    return null;
  };

  const currentPageDetails = getCurrentPageDetails();

  // Get page type info for a specific page number
  const getPageTypeInfo = (pageNumber: number): PageTypeInfo | undefined => {
    const info = pageTypeInfo.find(p => p.pageNumber === pageNumber);
    console.log(`[FlipbookViewer] getPageTypeInfo(${pageNumber}):`, info, 'Total pageTypeInfo:', pageTypeInfo.length);
    return info;
  };

  // Debug: Log pageTypeInfo on mount
  React.useEffect(() => {
    console.log('[FlipbookViewer] pageTypeInfo received:', pageTypeInfo);
    console.log('[FlipbookViewer] pageTypeInfo page numbers:', pageTypeInfo.map(p => p.pageNumber));
  }, [pageTypeInfo]);

  // Navigation functions
  const nextPage = () => {
    flipBookRef.current?.pageFlip().flipNext();
  };

  const prevPage = () => {
    flipBookRef.current?.pageFlip().flipPrev();
  };

  // Zoom functions
  const zoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.25, 3));
  };

  const zoomOut = () => {
    setZoomLevel(prev => {
      const newZoom = Math.max(prev - 0.25, 1.5);
      if (newZoom === 1.5) {
        setPanOffset({ x: 0, y: 0 });
      }
      return newZoom;
    });
  };

  const resetZoom = () => {
    setZoomLevel(1.5); // Reset to default 150%
    setPanOffset({ x: 0, y: 0 });
  };

  const onFlip = (e: any) => {
    setCurrentPage(e.data);
  };

  // Scroll to zoom functionality - only on the flipbook wrapper, not the whole container
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      // Only zoom when scrolling over the actual book, not the buttons
      const target = e.target as HTMLElement;
      if (target.closest('.nav-button') || target.closest('button')) {
        return; // Don't prevent scroll on buttons
      }

      e.preventDefault();
      const delta = e.deltaY;
      if (delta < 0) {
        // Scroll up = zoom in
        setZoomLevel(prev => Math.min(prev + 0.1, 3));
      } else {
        // Scroll down = zoom out
        setZoomLevel(prev => {
          const newZoom = Math.max(prev - 0.1, 1.5);
          if (newZoom === 1.5) {
            setPanOffset({ x: 0, y: 0 });
          }
          return newZoom;
        });
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false });
    }

    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheel);
      }
    };
  }, []);

  // Drag to pan functionality - ONLY when zoomed above 150%
  const handleMouseDown = (e: React.MouseEvent) => {
    // Only enable panning when significantly zoomed (above 1.75 to give buffer)
    if (zoomLevel > 1.75) {
      setIsPanning(true);
      setPanStart({
        x: e.clientX - panOffset.x,
        y: e.clientY - panOffset.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning && zoomLevel > 1.75) {
      setPanOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevPage();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextPage();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (showDetails) {
          setShowDetails(false);
        } else {
          onClose();
        }
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomIn();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        zoomOut();
      } else if (e.key === '0') {
        e.preventDefault();
        resetZoom();
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setShowDetails(prev => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showDetails]);

  // Loading state
  if (!totalPages || totalPages === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center">
        <div className="text-white text-xl">No pages available...</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center overflow-hidden">
      <style>{`
        /* Flipbook container with 3D perspective */
        .flipbook-container {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          perspective: 3000px;
          overflow: hidden !important;
          background: transparent;
          clip-path: inset(20px 0 20px 0);
          margin: -20px 0;
        }

        .flipbook-wrapper {
          position: relative;
          transform-origin: center center;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: ${zoomLevel > 1.75 ? (isPanning ? 'grabbing' : 'grab') : 'default'};
        }

        /* Remove all hover effects from pages */
        .stf__page:hover {
          cursor: default !important;
        }

        .page-content:hover {
          transform: none !important;
          cursor: default !important;
        }

        .page-content img:hover {
          transform: none !important;
          cursor: default !important;
        }

        /* Center the flipbook */
        .flipbook-demo {
          margin: 0 auto;
          display: block;
          filter: drop-shadow(0 30px 80px rgba(0, 0, 0, 0.7));
        }

        /* Page content styling */
        .page-content {
          width: 100%;
          height: 100%;
          background: linear-gradient(to bottom, #ffffff 0%, #f8f8f8 100%);
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          position: relative;
          overflow: hidden;
          box-shadow:
            inset 0 0 40px rgba(0, 0, 0, 0.05),
            0 0 40px rgba(0, 0, 0, 0.4);
          padding: 12px;
          margin: 0;
        }

        /* Fix duplicate image issue and visual artifacts */
        .stf__wrapper {
          overflow: hidden !important;
          box-shadow:
            0 0 80px rgba(0, 0, 0, 0.7),
            0 30px 100px rgba(0, 0, 0, 0.5);
          border-radius: 6px;
          background: transparent !important;
          clip-path: inset(0 0 0 0);
        }

        .stf__parent {
          overflow: hidden !important;
          background: transparent !important;
        }

        /* Hide any overflow or artifacts */
        .stf__block {
          overflow: hidden !important;
          background: transparent !important;
        }

        .flipbook-demo > * {
          overflow: hidden !important;
        }

        /* Ensure no artifacts show */
        .stf__wrapper::before,
        .stf__wrapper::after,
        .stf__parent::before,
        .stf__parent::after {
          display: none !important;
        }

        /* Hide any possible bars or artifacts */
        .stf__wrapper > div {
          background: transparent !important;
        }

        /* Hide the artifact/bar that appears above the book */
        .stf__outerShadow,
        .stf__hardShadow,
        .stf__hardInnerShadow {
          display: none !important;
          visibility: hidden !important;
        }

        /* Force hide any top elements or bars from the flipbook library */
        .flipbook-demo::before,
        .flipbook-demo::after {
          display: none !important;
          content: none !important;
        }

        /* Hide any navigation bars or UI elements from the library */
        .stf__parent [class*="shadow"]:not(.stf__page),
        .stf__parent [class*="bar"],
        .stf__parent [class*="ui"] {
          display: none !important;
        }

        /* Hide canvas elements that might be causing artifacts */
        .stf__canvas {
          display: none !important;
        }

        /* Ensure all direct children of wrapper except block are hidden if not pages */
        .stf__wrapper > :not(.stf__block):not(.stf__page) {
          display: none !important;
        }

        .stf__parent > :not(.stf__wrapper):not(.stf__block) {
          display: none !important;
        }

        /* Hide the black bar/line at the top of the flipbook */
        .flipbook-demo {
          position: relative;
          clip-path: inset(2px 0 0 0) !important;
        }

        /* Alternative: crop the top of the entire flipbook container slightly */
        .flipbook-wrapper {
          margin-top: 2px;
        }

        .page-content img {
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: 100%;
          object-fit: contain;
          object-position: center;
          user-select: none;
          -webkit-user-drag: none;
          display: block;
          margin: 0 auto;
          border-radius: 3px;
        }

        /* Text page styling */
        .text-page {
          background: linear-gradient(to bottom, #ffffff 0%, #f8f8f8 100%) !important;
        }

        .text-page > div {
          width: 100% !important;
          height: 100% !important;
        }

        .page-number {
          position: absolute;
          bottom: 24px;
          right: 24px;
          color: #666;
          font-size: 15px;
          font-family: 'Georgia', serif;
          font-weight: 500;
          background: rgba(255, 255, 255, 0.9);
          padding: 6px 12px;
          border-radius: 6px;
          backdrop-filter: blur(8px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        /* Page flip shadow enhancements */
        .stf__hardPage {
          box-shadow: 0 0 50px rgba(0, 0, 0, 0.5) !important;
          overflow: hidden !important;
        }

        /* Active page styling */
        .stf__page {
          box-shadow:
            0 0 40px rgba(0, 0, 0, 0.25),
            inset 0 0 20px rgba(0, 0, 0, 0.03);
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }

        /* Ensure all page elements are centered */
        .stf__page > * {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }

        /* Glassmorphic controls */
        .glassmorphic-control {
          background: rgba(255, 255, 255, 0.1) !important;
          backdrop-filter: blur(20px) saturate(180%) !important;
          -webkit-backdrop-filter: blur(20px) saturate(180%) !important;
          border: 1px solid rgba(255, 255, 255, 0.18) !important;
          box-shadow:
            0 8px 32px 0 rgba(0, 0, 0, 0.4),
            inset 0 1px 2px 0 rgba(255, 255, 255, 0.3) !important;
          color: white !important;
          transition: all 0.2s ease !important;
        }

        .glassmorphic-control:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.15) !important;
          border-color: rgba(255, 255, 255, 0.25) !important;
        }

        .glassmorphic-control:active:not(:disabled) {
          transform: scale(0.98) !important;
        }

        .glassmorphic-control:disabled {
          opacity: 0.3 !important;
          cursor: not-allowed !important;
        }

        /* Navigation buttons - NO hover animations */
        .nav-button {
          width: 64px !important;
          height: 64px !important;
          border-radius: 50% !important;
         
        }

        .nav-button:hover:not(:disabled) {
          /* No transform or scale on hover */
          background: rgba(255, 255, 255, 0.15) !important;
        }

        .nav-button:active:not(:disabled) {
          transform: scale(0.98) !important;
        }

        /* Responsive sizing */
        @media (max-width: 1024px) {
          .page-content {
            padding: 8px;
          }

          .nav-button {
            width: 56px !important;
            height: 56px !important;
          }
        }

        /* Smooth transitions */
        * {
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
      `}</style>

      <div className="relative w-full h-full flex flex-col items-center justify-center p-2 md:p-4 overflow-hidden">
        {/* Top Controls Bar */}
        <div className="absolute top-4 left-0 right-0 flex items-center justify-between px-4 z-50">
          {/* Left: Zoom Controls */}
          <div className="flex items-center gap-2 glassmorphic-control rounded-full px-3 py-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full text-white hover:bg-white/20"
              onClick={zoomOut}
              disabled={zoomLevel <= 1.5}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Badge variant="outline" className="bg-transparent border-white/30 text-white px-3 py-1.5 text-sm font-medium min-w-[70px] text-center">
              {Math.round(zoomLevel * 100)}%
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full text-white hover:bg-white/20"
              onClick={zoomIn}
              disabled={zoomLevel >= 3}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            {zoomLevel !== 1.5 && (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full text-white hover:bg-white/20 ml-1"
                onClick={resetZoom}
                title="Reset zoom"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Center: Title */}
          <div className="glassmorphic-control rounded-full px-6 py-2.5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              <span className="text-white font-semibold text-base hidden sm:inline">
                {bahi.title}
              </span>
            </div>
          </div>

          {/* Right: Info and Close */}
          <div className="flex items-center gap-2">
            {/* Info Popover */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="glassmorphic-control rounded-full w-11 h-11"
                >
                  <Info className="h-5 w-5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 bg-slate-900/95 border-slate-700 text-white backdrop-blur-xl" side="bottom" align="end">
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm text-slate-200 mb-3">Keyboard Shortcuts</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Navigate</span>
                      <kbd className="px-2 py-1 bg-slate-800 rounded text-xs">← →</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Zoom In/Out</span>
                      <kbd className="px-2 py-1 bg-slate-800 rounded text-xs">+ / -</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Pan (when zoomed)</span>
                      <kbd className="px-2 py-1 bg-slate-800 rounded text-xs">Drag</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Flip Page</span>
                      <kbd className="px-2 py-1 bg-slate-800 rounded text-xs">Click corners</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Reset Zoom</span>
                      <kbd className="px-2 py-1 bg-slate-800 rounded text-xs">0</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Page Details</span>
                      <kbd className="px-2 py-1 bg-slate-800 rounded text-xs">D</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Close</span>
                      <kbd className="px-2 py-1 bg-slate-800 rounded text-xs">ESC</kbd>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* Details Button */}
            <Button
              variant="ghost"
              size="icon"
              className={`glassmorphic-control rounded-full w-11 h-11 ${showDetails ? 'bg-white/30' : ''}`}
              onClick={() => setShowDetails(prev => !prev)}
              title="Page Details (D)"
            >
              <FileText className="h-5 w-5" />
            </Button>

            {/* Close Button */}
            <Button
              variant="ghost"
              size="icon"
              className="glassmorphic-control rounded-full w-11 h-11"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Flipbook Container */}
        <div
          ref={containerRef}
          className="flipbook-container"
          onMouseDown={zoomLevel > 1.75 ? handleMouseDown : undefined}
          onMouseMove={zoomLevel > 1.75 ? handleMouseMove : undefined}
          onMouseUp={zoomLevel > 1.75 ? handleMouseUp : undefined}
          onMouseLeave={zoomLevel > 1.75 ? handleMouseUp : undefined}
        >
          {/* Previous Page Button */}
          {currentPage > 0 && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 md:left-12 top-1/2 -translate-y-1/2 z-40 glassmorphic-control nav-button"
              onClick={prevPage}
            >
              <ChevronLeft className="h-7 w-7 md:h-8 md:w-8" />
            </Button>
          )}

          <div
            className="flipbook-wrapper"
            style={{
              transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`,
              transition: isPanning ? 'none' : 'transform 0.3s ease'
            }}
          >
            <HTMLFlipBook
              ref={flipBookRef}
              width={700}
              height={900}
              size="stretch"
              minWidth={400}
              maxWidth={700}
              minHeight={550}
              maxHeight={900}
              maxShadowOpacity={0.9}
              showCover={false}
              mobileScrollSupport={true}
              onFlip={onFlip}
              className="flipbook-demo"
              style={{}}
              startPage={initialPage - 1}
              drawShadow={true}
              flippingTime={700}
              usePortrait={false}
              startZIndex={0}
              autoSize={true}
              clickEventForward={true}
              useMouseEvents={true}
              swipeDistance={40}
              showPageCorners={true}
              disableFlipByClick={false}
            >
              {Array.from({ length: totalPages }, (_, index) => {
                const pageNumber = index + 1;
                const imageUrl = getPageImageUrl(pageNumber);
                const typeInfo = getPageTypeInfo(pageNumber);
                const isTextType = typeInfo?.type === 'text';
                const textData = typeInfo?.data || '';
                const textDataEntries = typeInfo?.dataEntries || [];
                return (
                  <Page
                    key={index}
                    pageNumber={pageNumber}
                    imageUrl={imageUrl}
                    isTextType={isTextType}
                    textData={textData}
                    textDataEntries={textDataEntries}
                  />
                );
              })}
            </HTMLFlipBook>
          </div>

          {/* Next Page Button */}
          {currentPage < totalPages - 2 && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 md:right-12 top-1/2 -translate-y-1/2 z-40 glassmorphic-control nav-button"
              onClick={nextPage}
            >
              <ChevronRight className="h-7 w-7 md:h-8 md:w-8" />
            </Button>
          )}
        </div>

        {/* Bottom: Page Indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 glassmorphic-control rounded-full px-6 py-2.5 z-50">
          <span className="text-white font-medium text-base">
            Page {currentPage + 1} of {totalPages}
          </span>
        </div>

        {/* Details Sidebar Drawer */}
        <div
          className={`fixed top-0 right-0 h-full w-96 bg-slate-900/95 backdrop-blur-xl border-l border-slate-700 transform transition-transform duration-300 ease-in-out z-[60] ${
            showDetails ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex flex-col h-full">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-700">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Page Details
              </h3>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10 rounded-full"
                onClick={() => setShowDetails(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {currentPageDetails ? (
                <div className="space-y-4">
                  {/* Image No */}
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Image No</label>
                    <p className="text-white text-sm mt-1 break-all">{currentPageDetails.image_no || '-'}</p>
                  </div>

                  {/* Documents */}
                  {currentPageDetails.documents && currentPageDetails.documents.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-slate-300">Document Information</h4>
                      {currentPageDetails.documents.map((doc, index) => (
                        <div key={doc._id || index} className="bg-slate-800/50 rounded-lg p-3 space-y-3">
                          {doc.document_name && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Document Name</label>
                              <p className="text-white text-sm mt-1">{doc.document_name}</p>
                            </div>
                          )}
                          {doc.document_name_field && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Document Name (Hindi)</label>
                              <p className="text-white text-sm mt-1">{doc.document_name_field}</p>
                            </div>
                          )}
                          {doc.purohit_name && (
                            <div>   
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Purohit Name</label>
                              <p className="text-white text-sm mt-1">{doc.purohit_name}</p>
                            </div>
                          )}
                          {doc.village_city && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Village/City</label>
                              <p className="text-white text-sm mt-1">{doc.village_city}</p>
                            </div>
                          )}
                          {doc.district && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">District</label>
                              <p className="text-white text-sm mt-1">{doc.district}</p>
                            </div>
                          )}
                          {doc.caste && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Caste</label>
                              <p className="text-white text-sm mt-1">{doc.caste}</p>
                            </div>
                          )}
                          {doc.sub_caste && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Sub Caste</label>
                              <p className="text-white text-sm mt-1">{doc.sub_caste}</p>
                            </div>
                          )}
                          {doc.gotra && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Gotra</label>
                              <p className="text-white text-sm mt-1">{doc.gotra}</p>
                            </div>
                          )}
                          {doc.kul_devta && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Kul Devta</label>
                              <p className="text-white text-sm mt-1">{doc.kul_devta}</p>
                            </div>
                          )}
                          {doc.given_name && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Name</label>
                              <p className="text-white text-sm mt-1">{doc.given_name} {doc.surname || ''}</p>
                            </div>
                          )}
                          {doc.tehsil && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Tehsil</label>
                              <p className="text-white text-sm mt-1">{doc.tehsil}</p>
                            </div>
                          )}
                          {doc.place && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Place</label>
                              <p className="text-white text-sm mt-1">{doc.place}</p>
                            </div>
                          )}
                          {doc.postoffice && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Post Office</label>
                              <p className="text-white text-sm mt-1">{doc.postoffice}</p>
                            </div>
                          )}
                          {doc.pincode && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Pincode</label>
                              <p className="text-white text-sm mt-1">{doc.pincode}</p>
                            </div>
                          )}
                          {doc.date_of_ritual && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Date of Ritual</label>
                              <p className="text-white text-sm mt-1">{doc.date_of_ritual}</p>
                            </div>
                          )}
                          {doc.ritual_name_1 && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Ritual</label>
                              <p className="text-white text-sm mt-1">{doc.ritual_name_1} {doc.whose_ritual_1 ? `(${doc.whose_ritual_1})` : ''}</p>
                            </div>
                          )}
                          {doc.ritual_name_2 && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Ritual 2</label>
                              <p className="text-white text-sm mt-1">{doc.ritual_name_2} {doc.whose_ritual_2 ? `(${doc.whose_ritual_2})` : ''}</p>
                            </div>
                          )}
                          {doc.feature && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Feature</label>
                              <p className="text-white text-sm mt-1">{doc.feature}</p>
                            </div>
                          )}
                          {doc.document_number && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Document Number</label>
                              <p className="text-white text-sm mt-1">{doc.document_number}</p>
                            </div>
                          )}
                          {doc.folio_number && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Folio Number</label>
                              <p className="text-white text-sm mt-1">{doc.folio_number}</p>
                            </div>
                          )}
                          {doc.zip_name && (
                            <div>
                              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Zip Name</label>
                              <p className="text-white text-sm mt-1 break-all text-xs opacity-70">{doc.zip_name}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <FileText className="h-12 w-12 mb-3 opacity-50" />
                  <p className="text-sm">No details available for this page</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Overlay when drawer is open */}
        {showDetails && (
          <div
            className="fixed inset-0 bg-black/30 z-[55]"
            onClick={() => setShowDetails(false)}
          />
        )}
      </div>
    </div>
  );
};
