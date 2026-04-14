import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  X,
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

// Import PageDetails from FlipbookViewer
import type { PageDetails } from './FlipbookViewer';

interface SinglePageViewerProps {
  imageUrl: string;
  title: string;
  pageInfo?: string;
  onClose: () => void;
  pageDetails?: PageDetails; // Page details data from API
  isTextType?: boolean; // If true, show text content instead of image
  textData?: string; // Text content when isTextType is true
}

export const SinglePageViewer: React.FC<SinglePageViewerProps> = ({
  imageUrl,
  title,
  pageInfo,
  onClose,
  pageDetails,
  isTextType = false,
  textData = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [imageError, setImageError] = useState(false);
  const [showDetails, setShowDetails] = useState(false); // Details drawer state

  // Zoom functions
  const zoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.25, 3));
  };

  const zoomOut = () => {
    setZoomLevel(prev => {
      const newZoom = Math.max(prev - 0.25, 0.5);
      if (newZoom === 1) {
        setPanOffset({ x: 0, y: 0 });
      }
      return newZoom;
    });
  };

  const resetZoom = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  // Scroll to zoom functionality
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button')) {
        return;
      }

      e.preventDefault();
      const delta = e.deltaY;
      if (delta < 0) {
        setZoomLevel(prev => Math.min(prev + 0.1, 3));
      } else {
        setZoomLevel(prev => {
          const newZoom = Math.max(prev - 0.1, 0.5);
          if (newZoom === 1) {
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

  // Drag to pan functionality
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel > 1) {
      setIsPanning(true);
      setPanStart({
        x: e.clientX - panOffset.x,
        y: e.clientY - panOffset.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning && zoomLevel > 1) {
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
      if (e.key === 'Escape') {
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

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center overflow-hidden">
      <style>{`
        .single-page-container {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .image-wrapper {
          position: relative;
          transform-origin: center center;
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: ${zoomLevel > 1 ? (isPanning ? 'grabbing' : 'grab') : 'default'};
          max-width: 90vw;
          max-height: 90vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .page-image {
          max-width: 100%;
          max-height: 90vh;
          width: auto;
          height: auto;
          object-fit: contain;
          user-select: none;
          -webkit-user-drag: none;
          box-shadow:
            0 25px 50px -12px rgba(0, 0, 0, 0.8),
            0 0 100px rgba(0, 0, 0, 0.6);
          border-radius: 8px;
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
      `}</style>

      <div className="relative w-full h-full flex flex-col items-center justify-center p-4 overflow-hidden">
        {/* Top Controls Bar */}
        <div className="absolute top-4 left-0 right-0 flex items-center justify-between px-4 z-50">
          {/* Left: Zoom Controls */}
          <div className="flex items-center gap-2 glassmorphic-control rounded-full px-3 py-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full text-white hover:bg-white/20"
              onClick={zoomOut}
              disabled={zoomLevel <= 0.5}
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
            {zoomLevel !== 1 && (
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
            <span className="text-white font-semibold text-base">
              {title}
            </span>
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
                      <span className="text-slate-300">Zoom In/Out</span>
                      <kbd className="px-2 py-1 bg-slate-800 rounded text-xs">+ / -</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Scroll to Zoom</span>
                      <kbd className="px-2 py-1 bg-slate-800 rounded text-xs">Wheel</kbd>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300">Pan (when zoomed)</span>
                      <kbd className="px-2 py-1 bg-slate-800 rounded text-xs">Drag</kbd>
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

        {/* Image Container */}
        <div
          ref={containerRef}
          className="single-page-container"
          onMouseDown={zoomLevel > 1 ? handleMouseDown : undefined}
          onMouseMove={zoomLevel > 1 ? handleMouseMove : undefined}
          onMouseUp={zoomLevel > 1 ? handleMouseUp : undefined}
          onMouseLeave={zoomLevel > 1 ? handleMouseUp : undefined}
        >
          <div
            className="image-wrapper"
            style={{
              transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`,
              transition: isPanning ? 'none' : 'transform 0.3s ease'
            }}
          >
            {isTextType ? (
              /* Text type document - show text content with handwritten font */
              <>
                {/* Import Google Handwritten Font */}
                <link
                  href="https://fonts.googleapis.com/css2?family=Kalam:wght@300;400;700&display=swap"
                  rel="stylesheet"
                />
                <div
                  style={{
                    width: '700px',
                    maxWidth: '90vw',
                    maxHeight: '85vh',
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    padding: '24px',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 100px rgba(0, 0, 0, 0.6)',
                    overflow: 'auto',
                    /* Paper-like background texture */
                    backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, #e5e5e5 31px, #e5e5e5 32px)'
                  }}
                >
                  <div
                    style={{
                      backgroundColor: 'transparent',
                      padding: '16px 24px',
                      minHeight: '400px'
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'Kalam', cursive",
                        fontSize: '18px',
                        lineHeight: '32px',
                        color: '#1a365d',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word'
                      }}
                    >
                      {textData || 'No text data available'}
                    </div>
                  </div>
                </div>
              </>
            ) : imageError ? (
              <div className="flex flex-col items-center justify-center bg-gray-800 text-white p-12 rounded-lg">
                <div className="text-red-500 text-4xl mb-3">⚠</div>
                <div className="text-lg font-semibold mb-1">Unable to load image</div>
                <div className="text-sm text-gray-400">The image could not be loaded</div>
              </div>
            ) : (
              <img
                src={imageUrl}
                alt={title}
                className="page-image"
                onError={() => setImageError(true)}
              />
            )}
          </div>
        </div>

        {/* Bottom: Page Info */}
        {pageInfo && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 glassmorphic-control rounded-full px-6 py-2.5 z-50">
            <span className="text-white font-medium text-sm">
              {pageInfo}
            </span>
          </div>
        )}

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
              {pageDetails ? (
                <div className="space-y-4">
                  {/* Image No */}
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Image No</label>
                    <p className="text-white text-sm mt-1 break-all">{pageDetails.image_no || '-'}</p>
                  </div>

                  {/* Documents */}
                  {pageDetails.documents && pageDetails.documents.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-slate-300">Document Information</h4>
                    
                      {pageDetails.documents.map((doc: any, index: number) => (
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
