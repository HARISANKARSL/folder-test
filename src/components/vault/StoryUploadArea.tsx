import React, { useCallback, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Upload,
  Image,
  Video,
  Music,
  FileText,
  Edit,
  X,
  ArrowLeft,
  ArrowRight,
  Trash2,
} from "lucide-react";
import EnhancedFilePreviewModal from "./EnhancedFilePreviewModal";

interface StoryUploadAreaProps {
  onFilesUploaded: (files: File[]) => void;
  memoryType: string;
  disabled?: boolean;
  mode?: 'initial' | 'add-more'; // 'initial' for new memories, 'add-more' for editing
}

interface UploadedFile {
  file: File;
  id: string;
  isEdited: boolean;
}

const getAcceptedFileTypes = (memoryType: string): string => {
  switch (memoryType) {
    case "photo":
      return ".jpg,.jpeg,.png,.gif,.webp,.svg,.bmp,.tiff,.tif,.ico";
    case "video":
      return ".mp4,.avi,.mov,.mkv,.webm,.flv,.wmv,.m4v,.3gp";
    case "audio":
      return ".mp3,.wav,.ogg,.aac,.m4a,.flac,.wma,.opus";
    case "document":
      return ".pdf,.doc,.docx,.xls,.xlsx,.txt,.rtf,.odt,.ods,.ppt,.pptx,.csv";
    default:
      return ".jpg,.jpeg,.png,.gif,.webp,.svg,.bmp,.tiff,.tif,.ico,.mp4,.avi,.mov,.mkv,.webm,.flv,.wmv,.m4v,.3gp,.mp3,.wav,.ogg,.aac,.m4a,.flac,.wma,.opus,.pdf,.doc,.docx,.xls,.xlsx,.txt,.rtf,.odt,.ods,.ppt,.pptx,.csv";
  }
};

const getFileTypeLabel = (memoryType: string): string => {
  switch (memoryType) {
    case "photo":
      return "photos";
    case "video":
      return "videos";
    case "audio":
      return "audio files";
    case "document":
      return "documents";
    case "others":
      return "other files";
    default:
      return "files";
  }
};

const validateFileType = (file: File, memoryType: string): boolean => {
  switch (memoryType) {
    case "photo":
      return file.type.startsWith("image/");
    case "video":
      return file.type.startsWith("video/");
    case "audio":
      return file.type.startsWith("audio/");
    case "document":
      return file.type.startsWith("application/") || file.type === "text/plain";
    case "others":
      return true; // Accept all file types for "others"
    default:
      return true;
  }
};

export const StoryUploadArea: React.FC<StoryUploadAreaProps> = ({
  onFilesUploaded,
  memoryType,
  disabled = false,
  mode = 'initial',
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0);
  const [showPreview, setShowPreview] = useState(false);
  const [editingFileIndex, setEditingFileIndex] = useState<number | null>(null);
  const uploadedRef = React.useRef(false);
  const { toast } = useToast();

  const generateFileId = () => Math.random().toString(36).substr(2, 9);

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
        return Image;
      case "video":
        return Video;
      case "audio":
        return Music;
      default:
        return FileText;
    }
  };

  const handleFiles = useCallback(
    (files: FileList) => {
      if (disabled) return;

      const fileArray = Array.from(files);

      // Validate file types based on memory type
      const invalidFiles = fileArray.filter(
        (file) => !validateFileType(file, memoryType)
      );
      if (invalidFiles.length > 0) {
        toast({
          title: "Invalid file type",
          description: `Please select ${getFileTypeLabel(
            memoryType
          )} that match the selected memory type`,
          variant: "destructive",
        });
        return;
      }

      const validFiles = fileArray.filter((file) => {
        if (file.size > 50 * 1024 * 1024) {
          toast({
            title: "File exceeds maximum size",
            description: `"${file.name}" exceeds the 50MB limit. Please select a smaller file.`,
            variant: "destructive",
          });
          return false;
        }
        return true;
      });

      if (validFiles.length > 0) {
        setIsLoading(true);
        setLoadingProgress(0);

        const interval = setInterval(() => {
          setLoadingProgress((prev) => {
            if (prev >= 100) {
              clearInterval(interval);
              setIsLoading(false);
              return 100;
            }
            return prev + 20;
          });
        }, 200);

        // Call onFilesUploaded after loading completes (outside setState)
        setTimeout(() => {
          if (!uploadedRef.current) {
            uploadedRef.current = true;
            onFilesUploaded(validFiles);
            // Reset after a short delay to allow next upload
            setTimeout(() => {
              uploadedRef.current = false;
            }, 500);
          }
        }, 1100);
      }
    },
    [toast, memoryType, disabled, onFilesUploaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        handleFiles(e.target.files);
        // Reset the input to allow selecting the same file again
        e.target.value = "";
      }
    },
    [handleFiles]
  );

  const handleEditFile = (index: number) => {
    const file = uploadedFiles[index];
    if (file && getFileType(file.file) === "image") {
      setEditingFileIndex(index);
    }
  };

  const handleSaveEditedFile = (editedFile: File) => {
    if (editingFileIndex !== null) {
      const updatedFiles = [...uploadedFiles];
      updatedFiles[editingFileIndex] = {
        ...updatedFiles[editingFileIndex],
        file: editedFile,
        isEdited: true,
      };
      setUploadedFiles(updatedFiles);
      setEditingFileIndex(null);

      toast({
        title: "File edited",
        description: "Your changes have been saved",
      });
    }
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
    if (selectedFileIndex >= uploadedFiles.length - 1) {
      setSelectedFileIndex(Math.max(0, uploadedFiles.length - 2));
    }
    if (uploadedFiles.length <= 1) {
      setShowPreview(false);
    }
  };

  const handleNavigateFile = (direction: "prev" | "next") => {
    if (direction === "prev" && selectedFileIndex > 0) {
      setSelectedFileIndex(selectedFileIndex - 1);
    } else if (
      direction === "next" &&
      selectedFileIndex < uploadedFiles.length - 1
    ) {
      setSelectedFileIndex(selectedFileIndex + 1);
    }
  };

  const handleAddToMemory = () => {
    const files = uploadedFiles.map((uploadedFile) => uploadedFile.file);
    onFilesUploaded(files);

    // Reset state to allow uploading more (no toast needed)
    setUploadedFiles([]);
    setShowPreview(false);
    setSelectedFileIndex(0);
  };

  const handleCancelUpload = () => {
    setUploadedFiles([]);
    setShowPreview(false);
    setSelectedFileIndex(0);
  };

  if (showPreview && uploadedFiles.length > 0) {
    const currentFile = uploadedFiles[selectedFileIndex];
    const FileIcon = getFileIcon(currentFile.file);

    return (
      <>
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-muted/20">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handleCancelUpload}>
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <h3 className="font-medium">Preview Files</h3>
                <span className="text-sm text-muted-foreground">
                  {selectedFileIndex + 1} of {uploadedFiles.length}
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancelUpload}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="interactive"
                  onClick={handleAddToMemory}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Add More ({uploadedFiles.length})
                </Button>
              </div>
            </div>

            {/* Main preview area */}
            <div className="relative h-64 bg-background flex items-center justify-center">
              {getFileType(currentFile.file) === "image" ? (
                <img
                  src={URL.createObjectURL(currentFile.file)}
                  alt={currentFile.file.name}
                  className="max-h-full max-w-full object-contain"
                />
              ) : getFileType(currentFile.file) === "video" ? (
                <video
                  src={URL.createObjectURL(currentFile.file)}
                  controls
                  className="max-h-full max-w-full"
                />
              ) : getFileType(currentFile.file) === "audio" ? (
                <div className="flex flex-col items-center gap-4">
                  <Music className="h-12 w-12 text-muted-foreground" />
                  <audio controls className="w-full max-w-xs">
                    <source src={URL.createObjectURL(currentFile.file)} />
                  </audio>
                  <p className="text-sm font-medium">{currentFile.file.name}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <FileText className="h-12 w-12 text-muted-foreground" />
                  <p className="text-sm font-medium">{currentFile.file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(currentFile.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              )}

              {/* Navigation arrows */}
              {uploadedFiles.length > 1 && (
                <>
                  {selectedFileIndex > 0 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="absolute left-4 top-1/2 -translate-y-1/2"
                      onClick={() => handleNavigateFile("prev")}
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </Button>
                  )}
                  {selectedFileIndex < uploadedFiles.length - 1 && (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="absolute right-4 top-1/2 -translate-y-1/2"
                      onClick={() => handleNavigateFile("next")}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  )}
                </>
              )}

              {/* File actions */}
              <div className="absolute top-4 right-4 flex gap-2">
                {getFileType(currentFile.file) === "image" && (
                  <Button
                    variant="glassmorphic"
                    size="icon"
                    className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/20 hover:bg-black/60 transition-all duration-300"
                    onClick={() => handleEditFile(selectedFileIndex)}
                  >
                    <Edit className="h-4 w-4 text-white" />
                  </Button>
                )}
                <Button
                  variant="glassmorphic"
                  size="icon"
                  className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/20 hover:bg-red-500/80 transition-all duration-300"
                  onClick={() => handleRemoveFile(selectedFileIndex)}
                >
                  <Trash2 className="h-4 w-4 text-white" />
                </Button>
              </div>
            </div>

            {/* Thumbnail strip */}
            <div className="p-4 border-t bg-muted/10">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {uploadedFiles.map((uploadedFile, index) => {
                  const IconComponent = getFileIcon(uploadedFile.file);
                  return (
                    <div
                      key={uploadedFile.id}
                      className={`relative flex-shrink-0 cursor-pointer rounded-lg border-2 overflow-hidden ${
                        selectedFileIndex === index
                          ? "border-primary"
                          : "border-muted hover:border-muted-foreground"
                      }`}
                      onClick={() => setSelectedFileIndex(index)}
                    >
                      {getFileType(uploadedFile.file) === "image" ? (
                        <img
                          src={URL.createObjectURL(uploadedFile.file)}
                          alt={uploadedFile.file.name}
                          className="w-16 h-16 object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-muted flex items-center justify-center">
                          <IconComponent className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}

                      {/* File indicator */}
                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 text-center">
                        {index + 1}
                      </div>

                      {/* Edited indicator */}
                      {uploadedFile.isEdited && (
                        <div className="absolute top-1 left-1 bg-success text-success-foreground rounded-full w-4 h-4 flex items-center justify-center text-xs">
                          ✓
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Modal */}
        {editingFileIndex !== null && uploadedFiles[editingFileIndex] && (
          <EnhancedFilePreviewModal
            isOpen={true}
            file={uploadedFiles[editingFileIndex].file}
            onClose={() => setEditingFileIndex(null)}
            onSave={handleSaveEditedFile}
          />
        )}
      </>
    );
  }

  return (
    <Card
      className={`transition-all duration-200 rounded-xl ${
        isDragOver ? "border-primary bg-primary/5" : "border-dashed border-2 border-muted-foreground/30"
      } ${disabled ? "opacity-50 pointer-events-none" : ""}`}
    >
      <CardContent className="p-3">
        <label
          htmlFor="story-file-upload"
          className="block text-center space-y-1 cursor-pointer"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-foreground">
              {isDragOver
                ? "Drop file(s) here"
                : "Click to upload or drag and drop"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {memoryType
                ? `Images, videos, audio, PDF, DOC supported · Max 50MB`
                : "Select memory type first to upload files"}
            </p>
          </div>
          {isLoading && (
            <div className="space-y-2">
              <Progress
                value={loadingProgress}
                className="w-full max-w-xs mx-auto"
              />
              <p className="text-sm text-muted-foreground">
                Loading... {loadingProgress}%
              </p>
            </div>
          )}
          <input
            id="story-file-upload"
            type="file"
            multiple
            className="hidden"
            onChange={handleFileInput}
            accept={getAcceptedFileTypes(memoryType)}
            disabled={disabled || !memoryType}
          />
        </label>
      </CardContent>
    </Card>
  );
};

export default StoryUploadArea;
