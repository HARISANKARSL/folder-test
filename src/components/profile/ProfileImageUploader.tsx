import React, { useRef, useState } from "react";
import ReactDOM from "react-dom";
import { Camera, UploadCloud, X, RotateCcw, RotateCw, RefreshCw, ZoomIn, ZoomOut, CheckCircle, Info, AlertCircle, User, Loader2 } from "lucide-react";
import Cropper from "react-easy-crop";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Stub types and functions for image upload (to be implemented with proper API)
export interface ProfileImageUploadResponse {
  success: boolean;
  imageUrl?: string;
  imageId?: string;
  message?: string;
}

// Stub function for registration image upload
const uploadProfileImageForRegistration = async (file: File): Promise<ProfileImageUploadResponse> => {
  console.warn('uploadProfileImageForRegistration is a stub - implement with proper API');
  return { success: true, imageUrl: URL.createObjectURL(file), imageId: 'stub-id' };
};

// Stub function for profile image upload
const uploadProfileImage = async (file: File): Promise<ProfileImageUploadResponse> => {
  console.warn('uploadProfileImage is a stub - implement with proper API');
  return { success: true, imageUrl: URL.createObjectURL(file), imageId: 'stub-id' };
};

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB as per backend requirements
const MIN_DIM = 300; // Minimum 300x300 as per backend requirements
const MAX_DIM = 1000; // Maximum 1000x1000 as per backend requirements

function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

function getBlobDimensions(blob: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve({ width: img.width, height: img.height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject();
    };
    img.src = URL.createObjectURL(blob);
  });
}

export interface ProfileImageUploaderProps {
  value?: string; // current image URL
  onChange?: (file: File | null, croppedBlob?: Blob | null, uploadResponse?: ProfileImageUploadResponse) => void;
  mode?: 'registration' | 'profile'; // determines which API endpoint to use
  title?: string;
  editMode?: boolean; // whether edit controls should be shown
}

export interface ProfileImageUploaderHandle {
  triggerFileInput: () => void;
}

const ProfileImageUploader = React.forwardRef<ProfileImageUploaderHandle, ProfileImageUploaderProps>(({
  value,
  onChange,
  mode = 'registration',
  title = mode === 'registration' ? 'Add your photo' : 'Profile Picture',
  editMode = true // default to true for registration mode
}, ref) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>("");
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(value || null);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(value || null);
  const [isUploaded, setIsUploaded] = useState(!!value);
  const [currentCropDimensions, setCurrentCropDimensions] = useState<{width: number, height: number} | null>(null);
  const [imageLoadError, setImageLoadError] = useState(false);

  // Expose triggerFileInput method to parent
  React.useImperativeHandle(ref, () => ({
    triggerFileInput: () => {
      inputRef.current?.click();
    }
  }));

  // Handle file selection/validation
  const handleFile = async (file: File) => {
    setError("");

    // Check file type (both MIME type and extension)
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];

    if (!ACCEPTED_TYPES.includes(file.type) || !fileExtension || !allowedExtensions.includes(fileExtension)) {
      setError(`Invalid file type. Only JPEG, PNG, and WebP images are allowed. Current file: ${file.type || 'unknown'}`);
      return;
    }

    // Check file size
    if (file.size > MAX_SIZE) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(1);
      setError(`File size is ${fileSizeMB} MB. Maximum allowed is 5 MB. Please compress or choose a smaller image.`);
      return;
    }

    try {
      // Just verify we can read the image, don't validate dimensions yet
      // Dimensions will be validated after cropping
      await getImageDimensions(file);

      // All initial validations passed
      setFile(file);
      setImageUrl(URL.createObjectURL(file));
      setCropModalOpen(true);
    } catch {
      setError("Could not read image file. Please try a different image.");
    }
  };

  // Handle drop/paste
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const file = e.clipboardData.files[0];
    if (file) handleFile(file);
  };

  // Handle crop save
  const handleCropSave = async () => {
    if (!imageUrl || !croppedAreaPixels || !file) return;
    setUploading(true);
    setUploadProgress(10);

    try {
      // Crop image client-side
      const croppedBlob = await getCroppedImg(imageUrl, croppedAreaPixels, rotation);
      setUploadProgress(20);

      // Auto-resize the cropped image to optimal dimensions
      const resizedBlob = await resizeImageToOptimalDimensions(croppedBlob);
      setUploadProgress(40);

      // Validate final image dimensions
      const { width, height } = await getBlobDimensions(resizedBlob);
      setUploadProgress(50);

      // Convert blob to file for upload
      const finalFile = new File([resizedBlob], file.name, {
        type: 'image/jpeg',
        lastModified: Date.now(),
      });

      setUploadProgress(60);

      // Upload to appropriate API based on mode
      const uploadFunction = mode === 'registration' ? uploadProfileImageForRegistration : uploadProfileImage;
      const response = await uploadFunction(finalFile);
      setUploadProgress(90);

      if (response.success && response.data) {
        setUploadProgress(100);
        setUploading(false);
        setCropModalOpen(false);

        // Handle both expected and actual API response structures
        const responseData = response.data;

        // For actual API response, use cropped blob URL as fallback for display
        const displayUrl = responseData.displayUrl || URL.createObjectURL(resizedBlob);

        // Use the display URL from the server response or fallback to blob URL
        setUploadedImageUrl(displayUrl);
        setImageUrl(displayUrl);
        setIsUploaded(true);
        setImageLoadError(false); // Reset any previous load errors

        const successMessage = mode === 'registration'
          ? `Photo uploaded successfully (${width}×${height} pixels)`
          : `Profile image updated successfully (${width}×${height} pixels)`;
        toast.success(successMessage);

        if (onChange) {
          // Create a normalized response object that works with both API structures
          const normalizedResponse = {
            ...responseData,
            // Use tempImageId as imageId if imageId is not present (for actual API response)
            imageId: responseData.imageId || (responseData as any).tempImageId,
            displayUrl: displayUrl
          };

          // For registration mode, pass all parameters for backward compatibility
          if (mode === 'registration') {
            onChange(file, resizedBlob, normalizedResponse);
          } else {
            // For profile mode, just pass the upload response
            onChange(null, null, normalizedResponse);
          }
        }
      } else {
        throw new Error(response.message || 'Upload failed');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      setUploading(false);
      setUploadProgress(0);

      // Handle specific server errors
      let errorMessage = "Failed to upload photo. Please try again.";

      if (error.message?.includes('server is currently unavailable') ||
          error.message?.includes('Connection refused')) {
        errorMessage = "The server is currently unavailable. Please try again later.";
      } else if (error.response?.status === 401) {
        errorMessage = "You are not authorized to upload images. Please login again.";
      } else if (error.response?.status === 413) {
        errorMessage = "Image file is too large. Please select a smaller image (max 5MB).";
      } else if (error.response?.status === 415) {
        errorMessage = "Unsupported image format. Please use JPEG, PNG, or WebP.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
    }
  };

  // Remove photo
  const handleRemove = () => {
    setFile(null);
    setImageUrl(null);
    setUploadedImageUrl(null);
    setIsUploaded(false);
    setError("");
    if (onChange) {
      if (mode === 'registration') {
        onChange(null, null);
      } else {
        onChange(null, null, undefined);
      }
    }
  };

  // Handle crop modal cancel
  const handleCropCancel = () => {
    setCropModalOpen(false);
    // Reset to previous state - if there was an uploaded image, keep it
    if (isUploaded && uploadedImageUrl) {
      setImageUrl(uploadedImageUrl);
    } else {
      // If no successful upload, clear everything
      setFile(null);
      setImageUrl(null);
      setUploadedImageUrl(null);
      setIsUploaded(false);
    }
  };

  // Cropper helper
  function onCropComplete(_: any, croppedPixels: any) {
    setCroppedAreaPixels(croppedPixels);
    // Calculate actual crop dimensions for real-time feedback
    if (croppedPixels && imgRef.current) {
      const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
      const scaleY = imgRef.current.naturalHeight / imgRef.current.height;
      const actualWidth = Math.round(croppedPixels.width * scaleX);
      const actualHeight = Math.round(croppedPixels.height * scaleY);
      setCurrentCropDimensions({ width: actualWidth, height: actualHeight });
    }
  }

  // Cropper image util - back to circular crop
  async function getCroppedImg(imageSrc: string, crop: any, rotation = 0): Promise<Blob> {
    const image = await createImage(imageSrc);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const size = Math.max(crop.width, crop.height);
    canvas.width = size;
    canvas.height = size;
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(
      image,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      -size / 2,
      -size / 2,
      size,
      size
    );
    ctx.restore();
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob!), "image/jpeg", 0.92);
    });
  }

  // Auto-resize image to optimal dimensions within the allowed range
  async function resizeImageToOptimalDimensions(blob: Blob): Promise<Blob> {
    const image = await createImage(URL.createObjectURL(blob));
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;

    // Calculate optimal dimensions - aim for 500x500 as a good middle ground
    const targetSize = 500;
    let { width: newWidth, height: newHeight } = image;

    // If image is larger than target, scale down proportionally
    if (Math.max(newWidth, newHeight) > targetSize) {
      const scale = targetSize / Math.max(newWidth, newHeight);
      newWidth = Math.round(newWidth * scale);
      newHeight = Math.round(newHeight * scale);
    }

    // Ensure dimensions are within acceptable range
    newWidth = Math.max(MIN_DIM, Math.min(MAX_DIM, newWidth));
    newHeight = Math.max(MIN_DIM, Math.min(MAX_DIM, newHeight));

    canvas.width = newWidth;
    canvas.height = newHeight;

    ctx.drawImage(image, 0, 0, newWidth, newHeight);

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob!), "image/jpeg", 0.92);
    });
  }

  function createImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  const isUploadDisabled = uploading;

  const getDisabledReason = () => {
    if (uploading) return "Uploading in progress...";
    return "";
  };

  // UI
  return (
    <div className="flex gap-4">
      {/* Main Upload Area */}
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <label className="font-semibold text-base">{title}</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <Info className="w-4 h-4 text-muted-foreground hover:text-foreground" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 text-sm" side="right">
              <div className="space-y-2">
                <h4 className="font-medium">Image Requirements:</h4>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• <strong>Formats:</strong> JPEG (.jpg, .jpeg), PNG (.png), WebP (.webp)</li>
                  <li>• <strong>Size:</strong> Maximum 5MB</li>
                  <li>• <strong>Final crop dimensions:</strong> 300×300 to 1000×1000 pixels</li>
                  <li>• Square crop recommended for best results</li>
                </ul>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className="relative w-full max-w-md mx-auto">
          {/* Professional Profile Display */}
          {!isUploaded && !editMode ? (
            <div className="flex flex-col items-center justify-center h-[240px] bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border border-gray-200">
              <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                <User className="w-12 h-12 text-gray-400" />
              </div>
              <p className="text-gray-600 font-medium mt-4">No profile picture</p>
              <p className="text-gray-400 text-sm">Click edit to add a photo</p>
            </div>
          ) : !isUploaded ? (
            <div
              className={`relative w-full h-[240px] border-2 border-dashed rounded-2xl flex items-center justify-center bg-white cursor-pointer transition-all group
                ${error ? "border-destructive" : "border-primary/40"}
                ${!imageUrl ? "hover:border-primary" : ""}
              `}
              onClick={() => editMode && inputRef.current?.click()}
              onDrop={editMode ? handleDrop : undefined}
              onDragOver={editMode ? (e => e.preventDefault()) : undefined}
              onPaste={editMode ? handlePaste : undefined}
              tabIndex={editMode ? 0 : -1}
              aria-label={editMode ? "Upload photo" : "Profile photo"}
            >
              <div className="flex flex-col items-center justify-center w-full h-full">
                <UploadCloud className="w-10 h-10 text-primary mb-2 group-hover:scale-110 transition-transform" />
                <span className="font-medium text-primary">Upload photo</span>
                <span className="text-xs text-muted-foreground">JPEG, PNG, WebP up to 5MB</span>
              </div>
            </div>
          ) : (
            /* Professional Profile Image Display */
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl border border-gray-200 p-6">
              <div className="flex flex-col items-center justify-center">
                <div className="relative group">
                  {imageLoadError || (!uploadedImageUrl && !imageUrl) ? (
                    <div className="rounded-full w-40 h-40 bg-gray-200 flex items-center justify-center border-4 border-white shadow-xl">
                      <User className="w-16 h-16 text-gray-400" />
                    </div>
                  ) : (
                    <img
                      src={uploadedImageUrl || imageUrl || ""}
                      alt="Profile preview"
                      className="rounded-full w-40 h-40 object-cover border-4 border-white shadow-xl"
                      onError={() => setImageLoadError(true)}
                      onLoad={() => setImageLoadError(false)}
                    />
                  )}

                  {/* Upload Progress Overlay */}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center">
                      {uploadProgress < 100 ? (
                        <>
                          <Loader2 className="w-10 h-10 text-white animate-spin mb-2" />
                          <span className="text-white text-sm font-medium">{uploadProgress}%</span>
                        </>
                      ) : (
                        <CheckCircle className="w-12 h-12 text-green-400" />
                      )}
                    </div>
                  )}

                  {!editMode && !uploading && (
                    <div className="absolute inset-0 bg-black/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-sm font-medium">View Image</span>
                    </div>
                  )}
                </div>

                {editMode ? (
                  <div className="flex gap-3 mt-4">
                    <Button size="sm" variant="outline" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleRemove(); }} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                      <X className="w-4 h-4 mr-1" />Remove
                    </Button>
                    <Button
                      size="sm"
                      variant="default"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (inputRef.current) {
                          inputRef.current.value = '';
                          inputRef.current.click();
                        }
                      }}
                      className="bg-primary hover:bg-primary/90"
                    >
                      <Camera className="w-4 h-4 mr-1" />
                      Change Photo
                    </Button>
                  </div>
                ) : (
                  <div className="mt-4">
                    <p className="text-gray-600 font-medium text-center">Profile Picture</p>
                    <p className="text-gray-400 text-sm text-center">Click edit to change</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {error && <div className="text-destructive text-xs mt-1">{error}</div>}

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="hidden"
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
      </div>

      {/* Cropper Modal */}
      {cropModalOpen && imageUrl && ReactDOM.createPortal(
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-2xl w-full mx-4 relative">
            <button
              className="absolute top-2 right-2 bg-white hover:bg-gray-100 rounded-full p-1.5 shadow-md text-gray-700 hover:text-gray-900 transition-colors z-10"
              onClick={handleCropCancel}
              aria-label="Cancel"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-2 font-semibold">Crop your {mode === 'registration' ? 'photo' : 'profile picture'}</div>

            <div className="flex gap-6">
              {/* Crop Area */}
              <div className="flex-1">
                <div className="relative w-full h-64 bg-muted rounded-lg overflow-hidden">
                  <Cropper
                    image={imageUrl}
                    crop={crop}
                    zoom={zoom}
                    rotation={rotation}
                    aspect={1}
                    cropShape="round"
                    showGrid={false}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onRotationChange={setRotation}
                    onCropComplete={onCropComplete}
                    minZoom={0.5}
                    maxZoom={4}
                  />
                </div>

                <div className="flex items-center gap-3 mt-4">
                  <Button size="sm" variant="outline" onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}>
                    <ZoomOut className="w-4 h-4" />
                  </Button>
                  <input
                    type="range"
                    min={0.5}
                    max={4}
                    step={0.01}
                    value={zoom}
                    onChange={e => setZoom(Number(e.target.value))}
                    className="flex-1"
                  />
                  <Button size="sm" variant="outline" onClick={() => setZoom(z => Math.min(4, z + 0.1))}>
                    <ZoomIn className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setRotation(r => r - 90)}>
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setRotation(r => r + 90)}>
                    <RotateCw className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => { setZoom(1); setRotation(0); setCrop({ x: 0, y: 0 }); }}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Side Panel with Requirements */}
              <div className="w-64 space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <h4 className="text-sm font-medium text-green-900 mb-2">✨ Auto-Resize</h4>
                  <div className="text-xs text-green-700 space-y-1">
                    <div>• Position your image in the circle</div>
                    <div>• We'll auto-resize to optimal dimensions</div>
                    <div>• Final size: {MIN_DIM}×{MIN_DIM} to {MAX_DIM}×{MAX_DIM}px</div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">💡 Tips</h4>
                  <div className="text-xs text-blue-700 space-y-1">
                    <div>• Use zoom and rotate to adjust your image</div>
                    <div>• Focus on the important part of your image</div>
                    <div>• Perfect for profile pictures</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <Button variant="outline" onClick={handleCropCancel}>
                Cancel
              </Button>
              <Button
                onClick={handleCropSave}
                disabled={isUploadDisabled}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                title={isUploadDisabled ? getDisabledReason() : undefined}
              >
                {uploading ? 'Uploading...' : 'Upload photo'}
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
});

ProfileImageUploader.displayName = 'ProfileImageUploader';

export default ProfileImageUploader;