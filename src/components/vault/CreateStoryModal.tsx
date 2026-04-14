import React, { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Image as ImageIcon, Type, Upload } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/components/ui/use-toast';

interface CreateStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateStoryModal({ isOpen, onClose }: CreateStoryModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [storyType, setStoryType] = useState<'photo' | 'text'>('photo');
  const [title, setTitle] = useState('');
  const [textContent, setTextContent] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({ title: 'Invalid format', description: 'Please select an image file', variant: 'destructive' });
        return;
      }
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    }
  };

  const handlePublish = () => {
    toast({ title: 'Story published!', description: 'Your story has been added successfully.' });
    setTimeout(() => {
      reset();
      onClose();
    }, 1000);
  };

  const reset = () => {
    setStep(1);
    setTitle('');
    setTextContent('');
    setPhotoPreview(null);
    setStoryType('photo');
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>

      <DialogContent className="sm:max-w-[500px] max-h-400 p-0 overflow-hidden bg-white/70 backdrop-blur-xl border-white/40 shadow-2xl rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/20 bg-white/40">
          <div className="flex items-center gap-3">
            <button
              onClick={() => step === 2 ? setStep(1) : null}
              className={`text-gray-500 hover:text-gray-900 transition-colors ${step === 1 ? 'invisible' : ''}`}
            >
              {/* <X className="w-5 h-5 rotate-45" /> Just using X as placeholder for back, let's use text or angle */}
            </button>
            <div>
              <h2 className="text-lg font-bold text-gray-900 leading-tight">Create Story</h2>
              <p className="text-xs text-gray-500 font-medium">
                Step {step}/2 — {step === 1 ? 'Pick Content' : 'Preview & Publish'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-800 transition-colors p-2 -mr-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {step === 1 && (
            <div className="space-y-6 animate-in slide-in-from-right-2">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Story Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give your story a title"
                  className="w-full bg-white/60 border border-white/60 focus:border-primary rounded-xl px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
                />
              </div>

              <div className="flex gap-3 p-1 bg-gray-100/50 rounded-xl">
                <button
                  onClick={() => setStoryType('photo')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${storyType === 'photo' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <ImageIcon className="w-4 h-4" /> Photo Story
                </button>
                <button
                  onClick={() => setStoryType('text')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${storyType === 'text' ? 'bg-white shadow-sm text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  <Type className="w-4 h-4" /> Text Story
                </button>
              </div>

              {storyType === 'photo' ? (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Select photo</label>
                  {photoPreview ? (
                    <div className="relative w-32 h-44 rounded-xl overflow-hidden border border-gray-200 group">
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button onClick={() => setPhotoPreview(null)} className="p-2 bg-white/20 hover:bg-red-500 rounded-full text-white backdrop-blur-sm transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="flex items-center gap-3 w-max p-4 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-primary hover:bg-primary/5 transition-all text-gray-500">
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <Upload className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-medium">Upload Image</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                    </label>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Write your story</label>
                  <textarea
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    placeholder="What's on your mind?"
                    className="w-full h-32 bg-white/60 border border-white/60 focus:border-primary rounded-xl px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 transition-all shadow-sm resize-none"
                  />
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="animate-in slide-in-from-right-2 flex flex-col items-center">
              <h3 className="font-bold text-gray-900 text-lg mb-1 truncate w-full text-center">{title || 'Untitled Story'}</h3>
              <p className="text-gray-500 text-xs text-center mb-6">1 slide by You</p>

              {/* Vertical Preview Card */}
              <div className="w-[260px] h-[300px] rounded-2xl overflow-hidden shadow-lg border border-gray-200 relative group bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-center p-6">
                <div className="absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-black/50 to-transparent" />

                {storyType === 'photo' && photoPreview ? (
                  <img src={photoPreview} alt="Story" className="absolute inset-0 w-full h-full object-cover" />
                ) : null}

                <div className="relative z-10 w-full">
                  {storyType === 'text' && (
                    <p className="text-white font-bold text-xl leading-relaxed drop-shadow-md break-words">{textContent || 'No text added'}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center px-6 py-4 border-t border-white/20 bg-white/40">
          <div className="flex gap-1.5">
            <div className={`h-1.5 rounded-full transition-all ${step === 1 ? 'w-4 bg-primary' : 'w-2 bg-gray-300'}`} />
            <div className={`h-1.5 rounded-full transition-all ${step === 2 ? 'w-4 bg-primary' : 'w-2 bg-gray-300'}`} />
          </div>
          <Button
            onClick={() => {
              if (step === 1) {
                if (storyType === 'photo' && !photoPreview) {
                  toast({ title: 'Image Required', description: 'Please select an image', variant: 'destructive' });
                  return;
                }
                setStep(2);
              } else {
                handlePublish();
              }
            }}
            className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white rounded-xl shadow-md h-10 px-8 font-semibold"
          >
            {step === 1 ? 'Next' : 'Publish Story'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
