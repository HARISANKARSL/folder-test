import React, { useState, useCallback, useRef, useEffect } from 'react';
import ReactCrop, { Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RotateCcw, RotateCw, Loader2, FileText, Music, Video } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import 'react-image-crop/dist/ReactCrop.css';

// Improved helper function to create cropped image
const getCroppedImg = async (
  image: HTMLImageElement,
  crop: PixelCrop,
  rotation: number = 0,
  fileName: string = 'cropped-image.png'
): Promise<File> => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('No 2d context');
  }

  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;

  // Calculate crop dimensions in original image coordinates
  const cropX = crop.x * scaleX;
  const cropY = crop.y * scaleY;
  const cropWidth = crop.width * scaleX;
  const cropHeight = crop.height * scaleY;

  // Set canvas to exact crop size (original resolution, no upscaling)
  canvas.width = Math.floor(cropWidth);
  canvas.height = Math.floor(cropHeight);

  ctx.imageSmoothingQuality = 'high';

  // If there's rotation, handle it
  if (rotation !== 0) {
    const centerX = cropWidth / 2;
    const centerY = cropHeight / 2;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.translate(-centerX, -centerY);
  }

  // Draw image at original resolution (1:1)
  ctx.drawImage(
    image,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    0,
    0,
    cropWidth,
    cropHeight
  );

  if (rotation !== 0) {
    ctx.restore();
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], fileName, { type: 'image/png' });
          resolve(file);
        } else {
          reject(new Error('Canvas is empty'));
        }
      },
      'image/png',
      0.95
    );
  });
};

interface EnhancedFilePreviewModalProps {
  isOpen: boolean;
  file: File | null;
  onClose: () => void;
  onSave: (croppedFile: File) => void;
}

const cropPresets = [
  { label: 'No Crop (Original)', value: 'original' },
  { label: 'Square (1:1)', value: 1 },
  { label: 'Portrait (3:4)', value: 3/4 },
  { label: 'Landscape (4:3)', value: 4/3 },
  { label: 'Wide (16:9)', value: 16/9 },
  { label: 'Custom (Free)', value: 'custom' }
];

const EnhancedFilePreviewModal: React.FC<EnhancedFilePreviewModalProps> = ({
  isOpen,
  file,
  onClose,
  onSave
}) => {
  const { toast } = useToast();
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState<'original' | 'custom' | number>('original');
  const [isSaving, setIsSaving] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>('');
  const imgRef = useRef<HTMLImageElement>(null);

  const isImage = file && file.type.startsWith('image/');

  // Create and cleanup image URL
  useEffect(() => {
    if (file && isImage) {
      const url = URL.createObjectURL(file);
      setImageUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
    return () => {};
  }, [file, isImage]);

  // Reset state when file changes or modal opens
  useEffect(() => {
    if (isOpen && file) {
      setCrop(undefined);
      setCompletedCrop(undefined);
      setRotation(0);
      setAspect('original');
      setImageLoaded(false);
      setIsSaving(false);
    }
  }, [isOpen, file]);

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    setImageLoaded(true);

    // Only set initial crop if not "original" mode
    if (aspect !== 'original') {
      const initialCrop = centerCrop(
        makeAspectCrop(
          {
            unit: '%',
            width: 90,
          },
          typeof aspect === 'number' ? aspect : 1,
          width,
          height
        ),
        width,
        height
      );
      setCrop(initialCrop);
    }
  }, [aspect]);

  const handleAspectChange = (value: string) => {
    const newAspect = value === 'original' ? 'original' :
                     value === 'custom' ? 'custom' :
                     parseFloat(value);
    setAspect(newAspect);

    if (imgRef.current && newAspect !== 'original') {
      const { width, height } = imgRef.current;
      const aspectRatio = newAspect === 'custom' ? undefined : newAspect as number;

      const newCrop = centerCrop(
        makeAspectCrop(
          {
            unit: '%',
            width: 90,
          },
          aspectRatio,
          width,
          height
        ),
        width,
        height
      );
      setCrop(newCrop);
    } else if (newAspect === 'original') {
      setCrop(undefined);
      setCompletedCrop(undefined);
    }
  };

  const handleRotate = (direction: 'left' | 'right') => {
    setRotation(prev => {
      const newRotation = direction === 'left' ? prev - 90 : prev + 90;
      return ((newRotation % 360) + 360) % 360;
    });
  };

  const handleCropComplete = useCallback((crop: PixelCrop) => {
    setCompletedCrop(crop);
  }, []);

  const handleSave = async () => {
    if (!file) return;

    // For non-images, save as-is
    if (!isImage) {
      onSave(file);
      return;
    }

    // For images without cropping (original), save as-is or with rotation
    if (aspect === 'original') {
      if (rotation === 0) {
        onSave(file);
        return;
      }

      // If there's rotation but no crop, still save original for now
      // TODO: Handle rotation without cropping
      onSave(file);
      return;
    }

    // For cropped images
    if (imgRef.current && completedCrop && completedCrop.width > 0 && completedCrop.height > 0) {
      setIsSaving(true);
      try {
        const croppedFile = await getCroppedImg(
          imgRef.current,
          completedCrop,
          rotation,
          file.name.replace(/\.[^/.]+$/, '') + '_cropped.png'
        );
        onSave(croppedFile);
        toast({
          title: "Image cropped successfully",
          description: "Your image has been cropped and saved"
        });
      } catch (error) {
        console.error('Error cropping image:', error);
        toast({
          title: "Cropping failed",
          description: "There was an error processing your image. Please try again.",
          variant: "destructive"
        });
      } finally {
        setIsSaving(false);
      }
    } else {
      // No valid crop selected, save original
      onSave(file);
    }
  };

  if (!file) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl w-[95vw] max-h-[90vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 py-4 border-b bg-background/50 backdrop-blur">
          <DialogTitle className="text-xl font-semibold">Edit File</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {isImage ? 'Crop and edit your image before saving' : 'Preview your file'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col flex-1 min-h-0">
          {isImage ? (
            <>
              {/* Image editing controls */}
              <div className="flex items-center gap-4 px-6 py-3 bg-muted/10 border-b flex-wrap">
                <div className="flex items-center gap-2">
                  <Label>Crop:</Label>
                  <Select value={aspect.toString()} onValueChange={handleAspectChange}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {cropPresets.map((preset) => (
                        <SelectItem key={preset.label} value={preset.value.toString()}>
                          {preset.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRotate('left')}
                    title="Rotate Left"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRotate('right')}
                    title="Rotate Right"
                  >
                    <RotateCw className="h-4 w-4" />
                  </Button>
                  {rotation !== 0 && (
                    <span className="text-sm text-muted-foreground">
                      {rotation}°
                    </span>
                  )}
                </div>

                {aspect !== 'original' && (
                  <div className="text-sm text-muted-foreground">
                    Drag corners to resize • Drag center to move
                  </div>
                )}
              </div>

              {/* Image crop area */}
              <div className="flex-1 overflow-auto bg-gradient-to-br from-background to-muted/20 min-h-0">
                <div className="p-6 flex justify-center items-center min-h-[500px]">
                  {aspect === 'original' ? (
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="shadow-lg rounded-lg"
                      style={{
                        transform: `rotate(${rotation}deg)`,
                        maxWidth: '100%',
                        maxHeight: '600px',
                        width: 'auto',
                        height: 'auto',
                        objectFit: 'contain'
                      }}
                    />
                  ) : (
                    imageUrl && (
                      <ReactCrop
                        crop={crop}
                        onChange={(newCrop) => setCrop(newCrop)}
                        onComplete={handleCropComplete}
                        aspect={aspect === 'custom' ? undefined : typeof aspect === 'number' ? aspect : undefined}
                        minWidth={30}
                        minHeight={30}
                        keepSelection
                        ruleOfThirds
                      >
                        <img
                          ref={imgRef}
                          src={imageUrl}
                          alt="Crop preview"
                          onLoad={onImageLoad}
                          className="shadow-lg rounded-lg"
                          style={{
                            transform: `rotate(${rotation}deg)`,
                            maxWidth: '100%',
                            maxHeight: '600px'
                          }}
                        />
                      </ReactCrop>
                    )
                  )}
                </div>
              </div>
            </>
          ) : (
            // Non-image file preview
            <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-background to-muted/20">
              <div className="text-center bg-background/50 backdrop-blur rounded-xl p-8 shadow-lg border">
                {file.type.startsWith('video/') ? (
                  <div className="space-y-4">
                    <Video className="w-16 h-16 mx-auto text-muted-foreground" />
                    <video
                      src={URL.createObjectURL(file)}
                      controls
                      className="max-w-md max-h-64 mx-auto"
                    />
                  </div>
                ) : file.type.startsWith('audio/') ? (
                  <div className="space-y-4">
                    <Music className="w-16 h-16 mx-auto text-muted-foreground" />
                    <audio
                      src={URL.createObjectURL(file)}
                      controls
                      className="mx-auto"
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <FileText className="w-16 h-16 mx-auto text-muted-foreground" />
                    <h3 className="font-medium">{file.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex justify-end gap-3 px-6 py-4 border-t bg-background/50 backdrop-blur flex-shrink-0">
            <Button variant="outline" onClick={onClose} className="px-6">
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving || (isImage && aspect !== 'original' && !completedCrop)}
              className="px-6 bg-primary hover:bg-primary/90"
            >
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {aspect === 'original' ? 'Save Original' : 'Crop & Save'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EnhancedFilePreviewModal;