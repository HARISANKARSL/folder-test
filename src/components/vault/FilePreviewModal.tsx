import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ChevronRight,
  ChevronLeft,
  Edit,
  X,
  Download,
  Music,
  FileText,
  Video,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";
import EnhancedFilePreviewModal from "./EnhancedFilePreviewModal";

interface UploadedFile {
  file: File;
  id: string;
  isEdited: boolean;
}

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: UploadedFile[];
  selectedIndex: number;
  onNavigate: (index: number) => void;
  onEditFile: (index: number, editedFile: File) => void;
  onRemoveFile: (index: number) => void;
  onSaveAll: () => void;
  hideCloseButton?: boolean;
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  isOpen,
  onClose,
  files,
  selectedIndex,
  onNavigate,
  onEditFile,
  onRemoveFile,
  onSaveAll,
  hideCloseButton = false,
}) => {
  const [editingFileIndex, setEditingFileIndex] = useState<number | null>(null);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 20 });
  const thumbnailScrollRef = useRef<HTMLDivElement>(null);

  // Memoize blob URLs to prevent recreation on every render
  const blobUrlCache = useRef<Map<string, string>>(new Map());

  // Create blob URL with caching
  const getBlobUrl = (file: File, id: string): string => {
    if (!blobUrlCache.current.has(id)) {
      const url = URL.createObjectURL(file);
      blobUrlCache.current.set(id, url);
    }
    return blobUrlCache.current.get(id)!;
  };

  // Cleanup blob URLs on unmount or when files change
  useEffect(() => {
    return () => {
      // Cleanup all blob URLs
      blobUrlCache.current.forEach((url) => URL.revokeObjectURL(url));
      blobUrlCache.current.clear();
    };
  }, [files]);

  // Auto-scroll thumbnail strip to keep selected item visible
  useEffect(() => {
    if (thumbnailScrollRef.current) {
      const container = thumbnailScrollRef.current;
      const thumbnailWidth = 92; // 80px + 12px gap
      const scrollPosition = selectedIndex * thumbnailWidth;
      const containerWidth = container.clientWidth;

      // Only scroll if selected item is out of view
      if (scrollPosition < container.scrollLeft ||
          scrollPosition > container.scrollLeft + containerWidth - thumbnailWidth) {
        container.scrollTo({
          left: scrollPosition - containerWidth / 2 + thumbnailWidth / 2,
          behavior: 'smooth'
        });
      }
    }
  }, [selectedIndex]);

  // Lazy load thumbnails as user scrolls
  useEffect(() => {
    const handleScroll = () => {
      if (!thumbnailScrollRef.current) return;

      const container = thumbnailScrollRef.current;
      const thumbnailWidth = 92;
      const visibleCount = Math.ceil(container.clientWidth / thumbnailWidth);
      const scrollOffset = Math.floor(container.scrollLeft / thumbnailWidth);

      const start = Math.max(0, scrollOffset - 5);
      const end = Math.min(files.length, scrollOffset + visibleCount + 5);

      setVisibleRange({ start, end });
    };

    const container = thumbnailScrollRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      handleScroll(); // Initial call
    }

    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, [files.length]);

  if (!files.length) return null;

  const currentFile = files[selectedIndex];
  const currentBlobUrl = useMemo(() =>
    getBlobUrl(currentFile.file, currentFile.id),
    [currentFile.file, currentFile.id]
  );

  const getFileType = (file: File) => {
    if (file.type.startsWith("image/")) return "image";
    if (file.type.startsWith("video/")) return "video";
    if (file.type.startsWith("audio/")) return "audio";
    return "document";
  };

  const getFileIcon = (file: File) => {
    const type = getFileType(file);
    switch (type) {
      case "image":
        return ImageIcon;
      case "video":
        return Video;
      case "audio":
        return Music;
      default:
        return FileText;
    }
  };

  const handleNavigateFile = (direction: "prev" | "next") => {
    if (direction === "prev" && selectedIndex > 0) {
      onNavigate(selectedIndex - 1);
    } else if (direction === "next" && selectedIndex < files.length - 1) {
      onNavigate(selectedIndex + 1);
    }
  };

  const handleEditFileModal = () => {
    if (getFileType(currentFile.file) === "image") {
      setEditingFileIndex(selectedIndex);
    }
  };

  const handleSaveEditedFile = (editedFile: File) => {
    if (editingFileIndex !== null) {
      onEditFile(editingFileIndex, editedFile);
      setEditingFileIndex(null);
    }
  };

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = currentBlobUrl;
    a.download = currentFile.file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const FileIcon = getFileIcon(currentFile.file);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl w-[95vw] h-[95vh] p-0 overflow-hidden">
          {/* Header */}
          <DialogHeader className="px-12 py-4 border-b bg-gradient-to-r from-primary/5 to-primary/10 backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileIcon className="h-5 w-5 text-primary" />
                <DialogTitle className="text-xl">Preview Files</DialogTitle>
                <Badge
                  variant="secondary"
                  className="bg-primary/10 text-primary"
                >
                  {selectedIndex + 1} of {files.length}
                </Badge>
              </div>
              <div className="flex gap-3">
                {!hideCloseButton && (
                  <Button variant="outline" size="sm" onClick={onClose}>
                    Cancel
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="interactive"
                  onClick={onSaveAll}
                  className="px-6"
                >
                  {files.length === 1 ? 'Save' : `Save All (${files.length})`}
                </Button>
              </div>
              {hideCloseButton && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  onClick={onClose}
                >
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </Button>
              )}
            </div>
          </DialogHeader>

          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Main preview area */}
            <div className="relative flex-1 bg-gradient-to-br from-background via-muted/20 to-muted/40 flex items-center justify-center overflow-hidden">
              {getFileType(currentFile.file) === "image" ? (
                <img
                  src={currentBlobUrl}
                  alt={currentFile.file.name}
                  className="max-h-full max-w-full object-contain shadow-2xl rounded-lg"
                />
              ) : getFileType(currentFile.file) === "video" ? (
                <video
                  src={currentBlobUrl}
                  controls
                  className="max-h-full max-w-full shadow-2xl rounded-lg"
                />
              ) : getFileType(currentFile.file) === "audio" ? (
                <div className="flex flex-col items-center gap-6 bg-background/80 backdrop-blur rounded-xl p-8 shadow-lg border">
                  <div className="p-4 bg-primary/10 rounded-full">
                    <Music className="h-12 w-12 text-primary" />
                  </div>
                  <audio controls className="w-full max-w-sm">
                    <source src={currentBlobUrl} />
                  </audio>
                  <p className="text-lg font-medium text-center">
                    {currentFile.file.name}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-6 bg-background/80 backdrop-blur rounded-xl p-8 shadow-lg border">
                  <div className="p-4 bg-primary/10 rounded-full">
                    <FileText className="h-12 w-12 text-primary" />
                  </div>
                  <p className="text-lg font-medium text-center">
                    {currentFile.file.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {(currentFile.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              )}

              {/* Navigation arrows */}
              {files.length > 1 && (
                <>
                  {selectedIndex > 0 && (
                    <Button
                      variant="glassmorphic"
                      size="lg"
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-secondary/20 shadow-xl group"
                      onClick={() => handleNavigateFile("prev")}
                    >
                      <ChevronLeft className="h-6 w-6 group-hover:translate-x-[-2px] transition-transform text-white duration-200" />
                    </Button>
                  )}
                  {selectedIndex < files.length - 1 && (
                    <Button
                      variant="glassmorphic"
                      size="lg"
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-14 h-14 bg-secondary/20 rounded-full text-white group"
                      onClick={() => handleNavigateFile("next")}
                    >
                      <ChevronRight className="h-6 w-6 group-hover:translate-x-[2px]  transition-transform text-white duration-200" />
                    </Button>
                  )}
                </>
              )}

              {/* File actions */}
              <div className="absolute top-6 right-6 flex gap-2">
                {getFileType(currentFile.file) === "image" && (
                  <Button
                    variant="glassmorphic"
                    size="icon"
                    className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/20 hover:bg-black/60 transition-all duration-300"
                    onClick={handleEditFileModal}
                  >
                    <Edit className="h-4 w-4 text-white" />
                  </Button>
                )}
                <Button
                  variant="glassmorphic"
                  size="icon"
                  className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/20 hover:bg-black/60 transition-all duration-300"
                  onClick={handleDownload}
                >
                  <Download className="h-4 w-4 text-white" />
                </Button>
                <Button
                  variant="glassmorphic"
                  size="icon"
                  className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/20 hover:bg-red-500/80 transition-all duration-300"
                  onClick={() => onRemoveFile(selectedIndex)}
                >
                  <Trash2 className="h-4 w-4 text-white" />
                </Button>
              </div>

              {/* File info overlay */}
              <div className="absolute bottom-6 left-6 bg-background/80 backdrop-blur rounded-lg p-3 shadow-lg border">
                <p className="font-medium text-sm">{currentFile.file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(currentFile.file.size / 1024 / 1024).toFixed(2)} MB •{" "}
                  {getFileType(currentFile.file).toUpperCase()}
                </p>
              </div>
            </div>

            {/* Thumbnail strip with virtual scrolling */}
            <div className="p-6 border-t bg-gradient-to-r from-muted/10 to-muted/20 backdrop-blur">
              <div
                ref={thumbnailScrollRef}
                className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent"
                style={{ position: 'relative' }}
              >
                {/* Spacer for virtual scrolling */}
                <div style={{ minWidth: `${visibleRange.start * 92}px` }} />

                {/* Render only visible thumbnails */}
                {files.slice(visibleRange.start, visibleRange.end).map((uploadedFile, relativeIndex) => {
                  const index = visibleRange.start + relativeIndex;
                  const IconComponent = getFileIcon(uploadedFile.file);
                  const isImage = getFileType(uploadedFile.file) === "image";

                  return (
                    <div
                      key={uploadedFile.id}
                      className={`relative flex-shrink-0 cursor-pointer rounded-xl border-2 overflow-hidden transition-all duration-200 hover:scale-105 ${
                        selectedIndex === index
                          ? "border-primary shadow-lg ring-2 ring-primary/20"
                          : "border-muted hover:border-primary/50 hover:shadow-md"
                      }`}
                      onClick={() => onNavigate(index)}
                    >
                      {isImage ? (
                        <img
                          src={getBlobUrl(uploadedFile.file, uploadedFile.id)}
                          alt={uploadedFile.file.name}
                          className="w-20 h-20 object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-gradient-to-br from-primary/10 to-primary/20 flex items-center justify-center">
                          <IconComponent className="h-8 w-8 text-primary" />
                        </div>
                      )}

                      {/* File indicator */}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent text-white text-xs p-2 text-center font-medium">
                        {index + 1}
                      </div>

                      {/* Edited indicator */}
                      {uploadedFile.isEdited && (
                        <div className="absolute top-2 left-2 bg-success text-success-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs shadow-lg">
                          ✓
                        </div>
                      )}

                      {/* Selected indicator */}
                      {selectedIndex === index && (
                        <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                          <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Spacer for remaining items */}
                <div style={{ minWidth: `${(files.length - visibleRange.end) * 92}px` }} />
              </div>

              {/* File counter for large sets */}
              {files.length > 10 && (
                <div className="mt-3 text-center text-sm text-muted-foreground">
                  Viewing {selectedIndex + 1} of {files.length} files
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      {editingFileIndex !== null && files[editingFileIndex] && (
        <EnhancedFilePreviewModal
          isOpen={true}
          file={files[editingFileIndex].file}
          onClose={() => setEditingFileIndex(null)}
          onSave={handleSaveEditedFile}
        />
      )}
    </>
  );
};

export default FilePreviewModal;
