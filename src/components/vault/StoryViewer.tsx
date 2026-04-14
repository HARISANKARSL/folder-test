import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Heart, Pause, Play, MoreVertical } from 'lucide-react';

interface StoryViewerProps {
  isOpen: boolean;
  onClose: () => void;
  storyUser: any;
}

export function StoryViewer({ isOpen, onClose, storyUser }: StoryViewerProps) {
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [liked, setLiked] = useState(false);

  // Simulate auto-progress
  useEffect(() => {
    if (!isOpen || isPaused) return;

    setProgress(0);
    const duration = 5000; // 5 seconds per slide
    const intervalTime = 50;
    const step = (100 * intervalTime) / duration;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          onClose(); // Auto close when done for mock
          return 100;
        }
        return prev + step;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [isOpen, isPaused, onClose]);

  if (!storyUser) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent showClose={false} className="sm:max-w-max p-0 overflow-hidden shadow-none border-none bg-transparent flex items-center justify-center">
        {/* The Viewer Card */}
        <div
          className="relative w-full max-w-[400px] h-[80vh] md:h-[850px] max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex flex-col"
          onMouseDown={() => setIsPaused(true)}
          onMouseUp={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          {/* Top Gradient Overlay */}
          <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-black/60 to-transparent z-10 pointer-events-none" />

          {/* Progress Bars */}
          <div className="absolute top-3 inset-x-3 z-20 flex gap-1.5">
            <div className="h-[3px] bg-white/30 rounded-full flex-1 overflow-hidden">
              <div className="h-full bg-white transition-all duration-75 ease-linear" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {/* Header Info */}
          <div className="absolute top-6 inset-x-4 z-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-white/50 overflow-hidden bg-gray-200">
                {storyUser.user.avatar ? (
                  <img src={storyUser.user.avatar} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-sm">
                    {storyUser.user.initials}
                  </div>
                )}
              </div>
              <div className="flex flex-col text-white drop-shadow-md">
                <span className="font-semibold text-[15px] leading-tight">{storyUser.user.name}</span>
                <span className="text-xs text-white/80 font-medium">1 / 1</span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-white">
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors" onClick={() => setIsPaused(!isPaused)}>
                {isPaused ? <Play className="w-5 h-5 drop-shadow-md" /> : <Pause className="w-5 h-5 drop-shadow-md" />}
              </button>
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors" onClick={onClose}>
                <X className="w-6 h-6 drop-shadow-md" />
              </button>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col items-center justify-center p-8 relative z-0">
            {storyUser.coverImage ? (
              <img src={storyUser.coverImage} className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className="text-center z-10">
                <h1 className="text-3xl font-bold text-white drop-shadow-lg mb-2 leading-tight">{storyUser.title || 'Untitled Story'}</h1>
                <p className="text-white/80 font-medium text-lg drop-shadow-md">{storyUser.user.name}</p>
              </div>
            )}
          </div>

          {/* Bottom Gradient Overlay */}
          <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-black/80 to-transparent z-10 pointer-events-none" />

          {/* Footer Actions */}
          <div className="absolute bottom-6 inset-x-6 z-20 flex items-end justify-between text-white">
            <div className="flex flex-col gap-1 drop-shadow-md max-w-[200px]">
              <p className="font-medium text-[15px] truncate">{storyUser.title || 'Untitled'}</p>
            </div>

            <div className="flex flex-col items-center gap-1 group">
              <button
                onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
                className={`w-12 h-12 rounded-full border border-white/20 flex items-center justify-center transition-all bg-black/20 hover:bg-black/40 ${liked ? 'bg-red-500/20 border-red-500/50' : ''}`}
              >
                <Heart className={`w-6 h-6 transition-all ${liked ? 'fill-red-500 text-red-500 scale-110' : 'text-white group-hover:scale-105'}`} />
              </button>
              <span className="text-[11px] font-medium text-white/80">{liked ? 2 : 1}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
