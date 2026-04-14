import React, { useCallback, useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Upload, File, Image, Video, Music, FileText, Edit, X, ArrowLeft, ArrowRight, Loader2, AlertCircle, Pause, Play } from 'lucide-react';
import FilePreviewModal from './FilePreviewModal';
import EnhancedFilePreviewModal from './EnhancedFilePreviewModal';

interface UploadAreaProps {
  onUpload?: (files: File[]) => void;  // Optional: for backward compatibility with direct upload
  onFilesSelected?: (files: File[]) => void;  // Callback for modal-first upload flow
  uploadState?: {
    isUploading: boolean;
    progress: number;
    currentFile: File | null;
    uploadedCount: number;
    totalFiles: number;
    isPaused: boolean;
    error: string | null;
    success: boolean;
    fileQueue: File[];
    failedFiles: {file: File, error: string}[];
  };
  onPauseUpload?: () => void;
  onResumeUpload?: () => void;
}

interface UploadedFile {
  file: File;
  id: string;
  isEdited: boolean;
}

export const EnhancedUploadArea: React.FC<UploadAreaProps> = ({ onUpload, onFilesSelected, uploadState, onPauseUpload, onResumeUpload }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(0);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const { toast } = useToast();

  const generateFileId = () => Math.random().toString(36).substr(2, 9);

  useEffect(() => {
    if (uploadState?.success && !uploadState.isUploading) {
      setUploadedFiles([]);
      setSelectedFileIndex(0);
    }
  }, [uploadState?.success, uploadState?.isUploading]);

  const getFileType = (file: File) => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('video/')) return 'video';
    if (file.type.startsWith('audio/')) return 'audio';
    return 'document';
  };

  const getFileIcon = (file: File) => {
    const type = getFileType(file);
    switch (type) {
      case 'image': return Image;
      case 'video': return Video;
      case 'audio': return Music;
      default: return FileText;
    }
  };

  const handleFiles = useCallback((files: FileList) => {
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      if (file.size > 50 * 1024 * 1024) {
        toast({
          title: "File exceeds maximum size",
          description: `"${file.name}" exceeds the 50MB limit. Please select a smaller file.`,
          variant: "destructive"
        });
        return false;
      }
      return true;
    });

    if (validFiles.length > 0) {
      // If onFilesSelected is provided (modal-first flow), skip preview and go directly to modal
      if (onFilesSelected) {
        onFilesSelected(validFiles);
        return;
      }

      // Otherwise, show preview modal (direct upload flow)
      setIsUploading(true);
      setUploadProgress(0);

      const interval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsUploading(false);

            // Add files to uploaded list
            const newFiles: UploadedFile[] = validFiles.map(file => ({
              file,
              id: generateFileId(),
              isEdited: false
            }));

            setUploadedFiles(newFiles);
            setSelectedFileIndex(0);
            setShowPreviewModal(true);

            return 100;
          }
          return prev + 10;
        });
      }, 200);
    }
  }, [toast, onFilesSelected]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
      // Reset the input to allow selecting the same file again
      e.target.value = '';
    }
  }, [handleFiles]);

  const handleEditFile = (index: number, editedFile: File) => {
    const updatedFiles = [...uploadedFiles];
    updatedFiles[index] = {
      ...updatedFiles[index],
      file: editedFile,
      isEdited: true
    };
    setUploadedFiles(updatedFiles);

    toast({
      title: "File edited",
      description: "Your changes have been saved"
    });
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    if (selectedFileIndex >= uploadedFiles.length - 1) {
      setSelectedFileIndex(Math.max(0, uploadedFiles.length - 2));
    }
    if (uploadedFiles.length <= 1) {
      setShowPreviewModal(false);
    }
  };

  const handleNavigateFile = (index: number) => {
    setSelectedFileIndex(index);
  };

  const handleSaveAll = () => {
    const files = uploadedFiles.map(uploadedFile => uploadedFile.file);

    // Use onFilesSelected if provided (modal-first flow), otherwise use onUpload (direct upload)
    if (onFilesSelected) {
      onFilesSelected(files);
      // Reset state for modal-first flow since files will be handled by modal
      setUploadedFiles([]);
      setSelectedFileIndex(0);
    } else if (onUpload) {
      onUpload(files);
      // Don't reset state yet for direct upload - keep files visible during upload
    }

    setShowPreviewModal(false);
  };

  const handleCancelUpload = () => {
    setUploadedFiles([]);
    setShowPreviewModal(false);
    setSelectedFileIndex(0);
  };

  const showPreviewButton = uploadedFiles.length > 0;

  if (showPreviewButton) {
    return (
      <>
        <Card className="transition-all duration-200 border-dashed border-2">
          <CardContent className="p-8">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <Upload className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-primary">
                  Files uploaded successfully!
                </h3>
                <p className="text-muted-foreground">
                  {uploadedFiles.length} file{uploadedFiles.length > 1 ? 's' : ''} ready to preview
                </p>
              </div>
              <div className="flex gap-3 justify-center">
                <Button
                  variant="outline"
                  onClick={() => setShowPreviewModal(true)}
                  className="px-6"
                >
                  Preview & Edit Files
                </Button>
                <Button
                  onClick={handleSaveAll}
                  variant="interactive"
                  className="px-6"
                >
                  Save All ({uploadedFiles.length})
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preview Modal */}
        <FilePreviewModal
          isOpen={showPreviewModal}
          onClose={() => setShowPreviewModal(false)}
          files={uploadedFiles}
          selectedIndex={selectedFileIndex}
          onNavigate={handleNavigateFile}
          onEditFile={handleEditFile}
          onRemoveFile={handleRemoveFile}
          onSaveAll={handleSaveAll}
        />

        {/* Upload Progress Modal */}
        {uploadState?.isUploading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md mx-4 shadow-2xl">
              <CardContent className="p-6 space-y-4">
                {/* Header */}
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center shadow-lg">
                    {uploadState.success ? (
                      <Loader2 className="h-6 w-6 text-white animate-spin" />
                    ) : uploadState.isPaused ? (
                      <Pause className="h-6 w-6 text-white" />
                    ) : uploadState.error ? (
                      <AlertCircle className="h-6 w-6 text-white" />
                    ) : (
                      <Loader2 className="h-6 w-6 text-white animate-spin" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-base font-semibold text-gray-900">
                      {uploadState.error
                        ? 'Upload Failed'
                        : uploadState.isPaused
                        ? 'Upload Paused'
                        : uploadState.success
                        ? 'Processing...'
                        : uploadState.totalFiles > 1
                        ? `Uploading ${uploadState.uploadedCount + 1} of ${uploadState.totalFiles} files`
                        : uploadState.currentFile?.name || 'Uploading...'}
                    </div>
                    <div className="text-sm text-gray-600 truncate">
                      {uploadState.currentFile?.name}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-700 font-medium">
                      {uploadState.isPaused ? 'Paused' : uploadState.success ? 'Complete' : uploadState.error ? 'Error' : 'Uploading'}
                    </span>
                    <div className="flex items-center gap-2">
                      {!uploadState.success && uploadState.isUploading && !uploadState.error && onPauseUpload && onResumeUpload && (
                        uploadState.isPaused ? (
                          <Button size="sm" variant="default" onClick={onResumeUpload} className="h-7 px-2 bg-teal-600 hover:bg-teal-700">
                            <Play className="h-3 w-3 mr-1" />
                            Resume
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" onClick={onPauseUpload} className="h-7 px-2 border-teal-300 text-teal-700 hover:bg-teal-50">
                            <Pause className="h-3 w-3 mr-1" />
                            Pause
                          </Button>
                        )
                      )}
                      <span className={`font-semibold ${uploadState.error ? 'text-red-600' : 'text-teal-600'}`}>
                        {uploadState.success ? '' : uploadState.error ? '' : `${uploadState.progress}%`}
                      </span>
                    </div>
                  </div>
                  <Progress
                    value={uploadState.progress}
                    className={`h-3 bg-gray-200/50 rounded-full ${
                      uploadState.error
                        ? '[&>div]:bg-gradient-to-r [&>div]:from-red-500 [&>div]:to-red-600'
                        : '[&>div]:bg-gradient-to-r [&>div]:from-teal-500 [&>div]:to-teal-600'
                    }`}
                  />
                  <p className="text-xs text-gray-500 text-center">
                    {uploadState.isPaused
                      ? 'Upload paused - Click Resume to continue'
                      : uploadState.success
                      ? 'Please wait until your files are loaded...'
                      : uploadState.error
                      ? 'Upload failed - Please try again'
                      : uploadState.totalFiles > 1
                      ? `Uploading file ${uploadState.uploadedCount + 1} of ${uploadState.totalFiles}...`
                      : 'Please wait while your file is being uploaded'}
                  </p>
                </div>

                {/* File List */}
                {uploadState.totalFiles > 1 && (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    <div className="text-xs font-medium text-gray-700 mb-2">Upload Progress:</div>
                    {uploadState.fileQueue.map((file, index) => {
                      const isCompleted = index < uploadState.uploadedCount;
                      const isCurrent = index === uploadState.uploadedCount;
                      const isFailed = uploadState.failedFiles.some(f => f.file.name === file.name);

                      return (
                        <div
                          key={index}
                          className={`flex items-center gap-2 p-2 rounded-lg ${
                            isCompleted && !isFailed
                              ? 'bg-green-50 border border-green-200'
                              : isCurrent
                              ? 'bg-blue-50 border border-blue-200'
                              : isFailed
                              ? 'bg-red-50 border border-red-200'
                              : 'bg-gray-50 border border-gray-200'
                          }`}
                        >
                          <div className="flex-shrink-0">
                            {isCompleted && !isFailed ? (
                              <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            ) : isCurrent ? (
                              <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                            ) : isFailed ? (
                              <AlertCircle className="w-5 h-5 text-red-600" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs truncate ${
                              isCompleted && !isFailed
                                ? 'text-green-700 font-medium'
                                : isCurrent
                                ? 'text-blue-700 font-medium'
                                : isFailed
                                ? 'text-red-700'
                                : 'text-gray-600'
                            }`}>
                              {file.name}
                            </p>
                          </div>
                          <div className="flex-shrink-0">
                            <span className={`text-xs font-medium ${
                              isCompleted && !isFailed
                                ? 'text-green-600'
                                : isCurrent
                                ? 'text-blue-600'
                                : isFailed
                                ? 'text-red-600'
                                : 'text-gray-400'
                            }`}>
                              {isCompleted && !isFailed ? '✓ Done' : isCurrent ? 'Uploading...' : isFailed ? '✗ Failed' : 'Pending'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Error Message */}
                {uploadState.error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm text-red-700 font-medium">Upload Error</p>
                        <p className="text-xs text-red-600 mt-1">{uploadState.error}</p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </>
    );
  }

  return (
    <Card className={`transition-all duration-200 ${isDragOver ? 'border-primary bg-primary/5' : 'border-dashed border-2'}`}>
      <CardContent className="p-8">
        <div
          className="text-center space-y-4"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="flex justify-center">
            <Upload className={`h-12 w-12 ${isDragOver ? 'text-primary' : 'text-muted-foreground'}`} />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">
              {isDragOver ? 'Drop files here' : 'Upload memories to your family vault'}
            </h3> 
            <p className="text-muted-foreground">
              Drag and drop your photos, videos, documents, or click to browse
            </p>
          </div>
          {isUploading ? (
            <div className="space-y-2">
              <Progress value={uploadProgress} className="w-full max-w-xs mx-auto" />
              <p className="text-sm text-muted-foreground">Loading... {uploadProgress}%</p>
            </div>
          ) : (
            <div className="space-y-4">
              <Button asChild>
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="h-4 w-4 mr-2" />
                  Choose Files
                </label>
              </Button>
              <input
                id="file-upload"
                type="file"
                multiple
                className="hidden"
                onChange={handleFileInput}
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
              />
            </div>
          )}
          <div className="flex justify-center gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Image className="h-3 w-3" /> Photos
            </span>
            <span className="flex items-center gap-1">
              <Video className="h-3 w-3" /> Videos
            </span>
            <span className="flex items-center gap-1">
              <Music className="h-3 w-3" /> Audio
            </span>
            <span className="flex items-center gap-1">
              <FileText className="h-3 w-3" /> Documents
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Maximum file size: 50MB
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default EnhancedUploadArea;