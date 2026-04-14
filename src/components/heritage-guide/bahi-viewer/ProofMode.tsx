import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  X, 
  Eye, 
  EyeOff,
  ChevronRight
} from 'lucide-react';
import type { BahiBook, Highlight } from './BahiViewerLayout';

interface ProofModeProps {
  bahi: BahiBook;
  highlights: Highlight[];
  selectedEntry: Highlight | null;
  onExit: () => void;
}

export const ProofMode: React.FC<ProofModeProps> = ({
  bahi,
  highlights,
  selectedEntry,
  onExit
}) => {
  const [showHighlights, setShowHighlights] = useState(true);
  const [showLineageOverlay, setShowLineageOverlay] = useState(false);

  // Handle ESC key to exit
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExit();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onExit]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header Controls */}
      <div className="bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-white text-sm">
          <span>{bahi.district}</span>
          <ChevronRight className="h-3 w-3" />
          <span>{bahi.village}</span>
          <ChevronRight className="h-3 w-3" />
          <span>{bahi.caste}</span>
          <ChevronRight className="h-3 w-3" />
          <span className="font-medium">{bahi.title}</span>
          {selectedEntry && (
            <>
              <ChevronRight className="h-3 w-3" />
              <span className="text-accent">{selectedEntry.name}</span>
            </>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowHighlights(!showHighlights)}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            {showHighlights ? (
              <>
                <EyeOff className="h-4 w-4 mr-2" />
                Hide Highlights
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 mr-2" />
                Show Highlights
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLineageOverlay(!showLineageOverlay)}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            {showLineageOverlay ? 'Hide Lineage' : 'Show Lineage'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onExit}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <X className="h-4 w-4 mr-2" />
            Close
          </Button>
        </div>
      </div>

      {/* Main Viewer */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div 
          className="relative bg-white shadow-2xl"
          style={{ 
            aspectRatio: '297/420',
            maxHeight: '90vh',
            maxWidth: '90vw'
          }}
        >
          {/* Bahi Page Image */}
          <img
            src="/dummy-bahi-page.jpg"
            alt={`Bahi Page ${bahi.currentPage}`}
            className="object-contain w-full h-full"
            draggable={false}
          />

          {/* Highlight Overlays */}
          {showHighlights && highlights.map((highlight) => (
            <div
              key={highlight.id}
              className={`absolute border-2 rounded-sm transition-all duration-300 ${
                selectedEntry?.id === highlight.id
                  ? 'border-accent bg-[#468b78]/40 animate-pulse shadow-lg'
                  : 'border-accent bg-[#468b78]/20'
              }`}
              style={{
                top: highlight.top,
                left: highlight.left,
                width: highlight.width,
                height: highlight.height,
              }}
            />
          ))}

          {/* Lineage Overlay */}
          {showLineageOverlay && selectedEntry && (
            <div className="absolute top-4 left-4 bg-black/80 text-white p-4 rounded-lg max-w-md">
              <h3 className="font-serif text-lg mb-2">{selectedEntry.name}</h3>
              <p className="text-sm opacity-90">{selectedEntry.lineage}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedEntry.rituals.map((ritual, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {ritual}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Purvaj Watermark Seal */}
          <div className="absolute bottom-4 right-4">
            <div className="bg-white/95 border-2 border-primary/20 px-4 py-3 rounded-lg shadow-lg">
              <div className="text-center">
                <div className="font-serif font-bold text-primary text-lg">पूर्वज</div>
                <div className="text-xs text-muted-foreground mt-1">Heritage Verified</div>
                <div className="text-xs font-mono mt-1">ID: PJ-{bahi.id}-{bahi.currentPage}</div>
              </div>
            </div>
          </div>

          {/* Page Number */}
          <div className="absolute top-4 right-4">
            <div className="bg-black/60 text-white px-3 py-2 rounded text-sm font-mono">
              Page {bahi.currentPage} of {bahi.totalPages}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Instructions */}
      <div className="bg-black/80 backdrop-blur-sm p-4 text-center">
        <p className="text-white/80 text-sm">
          This is the authentic Bahi page showing the verified heritage entry. 
          Press <kbd className="bg-white/20 px-2 py-1 rounded text-xs">ESC</kbd> to close.
        </p>
      </div>
    </div>
  );
};