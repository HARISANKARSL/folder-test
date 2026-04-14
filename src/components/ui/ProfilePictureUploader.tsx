import React, { useRef, useState } from "react";
import ReactDOM from "react-dom";
import { Camera, UploadCloud, X, RotateCcw, RotateCw, RefreshCw, ZoomIn, ZoomOut, CheckCircle } from "lucide-react";
import Cropper from "react-easy-crop";
import { Button } from "./button";
import { toast } from "sonner";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg", "image/heic"];
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const MIN_DIM = 256;

function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export interface ProfilePictureUploaderProps {
  value?: string; // url
  onChange?: (file: File | null, croppedBlob?: Blob | null) => void;
}

const ProfilePictureUploader: React.FC<ProfilePictureUploaderProps> = ({ value, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);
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

  // Handle file selection/validation
  const handleFile = async (file: File) => {
    setError("");
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Only image files are allowed");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("File size should be less than 10 MB");
      return;
    }
    try {
      const { width, height } = await getImageDimensions(file);
      if (width < MIN_DIM || height < MIN_DIM) {
        setError("Image must be at least 256×256 pixels");
        return;
      }
      setFile(file);
      setImageUrl(URL.createObjectURL(file));
      setCropModalOpen(true);
    } catch {
      setError("Could not read image");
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
    if (!imageUrl || !croppedAreaPixels) return;
    setUploading(true);
    setUploadProgress(10);

    // Crop image client-side
    const croppedBlob = await getCroppedImg(imageUrl, croppedAreaPixels, rotation);
    setUploadProgress(60);

    // Simulate upload (replace with your upload API)
    setTimeout(() => {
      setUploadProgress(100);
      setUploading(false);
      setCropModalOpen(false);
      setImageUrl(URL.createObjectURL(croppedBlob));
      toast.success("Photo saved");
      if (onChange) onChange(file, croppedBlob);
    }, 1200);
  };

  // Remove photo
  const handleRemove = () => {
    setFile(null);
    setImageUrl(null);
    setError("");
    if (onChange) onChange(null, null);
  };

  // Cropper helper
  function onCropComplete(_: any, croppedPixels: any) {
    setCroppedAreaPixels(croppedPixels);
  }

  // Cropper image util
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

  function createImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  // UI
  return (
    <div className="space-y-2">
      <label className="font-semibold text-base">Add your photo</label>
      <div className="text-xs text-muted-foreground mb-2">
        Drag and drop or choose a file. Square crop recommended.<br />
        JPG, PNG, WEBP up to 10 MB.
      </div>
      <div
        className={`relative w-full max-w-md mx-auto h-[180px] border-2 border-dashed rounded-xl flex items-center justify-center bg-white cursor-pointer transition-all
          ${error ? "border-destructive" : "border-primary/40"}
          ${!imageUrl ? "hover:border-primary" : ""}
        `}
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
        onPaste={handlePaste}
        tabIndex={0}
        aria-label="Upload photo"
      >
        {!imageUrl ? (
          <div className="flex flex-col items-center justify-center w-full h-full">
            <UploadCloud className="w-10 h-10 text-primary mb-2" />
            <span className="font-medium text-primary">Upload photo</span>
            <span className="text-xs text-muted-foreground">JPG, PNG, WEBP up to 10 MB</span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center w-full h-full">
            <div className="relative">
              <img
                src={imageUrl}
                alt="Avatar preview"
                className="rounded-full w-24 h-24 object-cover border-2 border-primary"
              />
              {uploading && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-24 h-24">
                    <circle
                      cx="48"
                      cy="48"
                      r="44"
                      stroke="#0ea5e9"
                      strokeWidth="4"
                      fill="none"
                      strokeDasharray={2 * Math.PI * 44}
                      strokeDashoffset={2 * Math.PI * 44 * (1 - uploadProgress / 100)}
                    />
                  </svg>
                  {uploadProgress === 100 && <CheckCircle className="w-8 h-8 text-green-500 absolute" />}
                </div>
              )}
            </div>
            <div className="flex gap-2 mt-2">
              <Button size="sm" variant="outline" onClick={handleRemove}><X className="w-4 h-4 mr-1" />Remove</Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => inputRef.current?.click()} // <-- Only open file picker
              >
                <Camera className="w-4 h-4 mr-1" />Edit
              </Button>
            </div>
          </div>
        )}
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
      {error && <div className="text-destructive text-xs mt-1">{error}</div>}

      {/* Cropper Modal */}
      {cropModalOpen && imageUrl && ReactDOM.createPortal(
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-lg w-full relative">
            <button
              className="absolute top-2 right-2 text-muted"
              onClick={() => setCropModalOpen(false)}
              aria-label="Cancel"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mb-4 font-semibold">Crop your photo</div>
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
              <Button size="sm" variant="outline" onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}><ZoomOut className="w-4 h-4" /></Button>
              <input type="range" min={0.5} max={4} step={0.01} value={zoom} onChange={e => setZoom(Number(e.target.value))} className="flex-1" />
              <Button size="sm" variant="outline" onClick={() => setZoom(z => Math.min(4, z + 0.1))}><ZoomIn className="w-4 h-4" /></Button>
              <Button size="sm" variant="outline" onClick={() => setRotation(r => r - 90)}><RotateCcw className="w-4 h-4" /></Button>
              <Button size="sm" variant="outline" onClick={() => setRotation(r => r + 90)}><RotateCw className="w-4 h-4" /></Button>
              <Button size="sm" variant="outline" onClick={() => { setZoom(1); setRotation(0); setCrop({ x: 0, y: 0 }); }}><RefreshCw className="w-4 h-4" /></Button>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button variant="ghost" onClick={() => setCropModalOpen(false)}>Cancel</Button>
              <Button onClick={handleCropSave}>Save photo</Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default ProfilePictureUploader;