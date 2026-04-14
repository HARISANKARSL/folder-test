import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  CloudUpload, Plus, Upload,
  Grid, UserCheck, Tag, Share2, Users, FolderOpen, Inbox, Send
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PermissionGate } from '@/components/common/PermissionGate';
import { FEATURES } from '@/config/permissionConfig';

interface VaultSidebarProps {
  onFilesSelected: (files: File[]) => void;
  onAddStory: () => void;
  onUploadPhoto: () => void;
  onUploadVideo: () => void;
  onUploadDocument: () => void;
  onUploadAudio: () => void;
  tagFilter: 'all' | 'tagged-me' | 'tagged-others';
  onTagFilterChange: (filter: 'all' | 'tagged-me' | 'tagged-others') => void;
  sharedFilter: 'none' | 'shared-with-me' | 'shared-by-me';
  onSharedFilterChange: (filter: 'none' | 'shared-with-me' | 'shared-by-me') => void;
  memoriesCount?: number;
}

export const VaultSidebar: React.FC<VaultSidebarProps> = ({
  onFilesSelected,
  onAddStory,
  onUploadPhoto,
  onUploadVideo,
  onUploadDocument,
  onUploadAudio,
  tagFilter,
  onTagFilterChange,
  sharedFilter,
  onSharedFilterChange,
  memoriesCount = 0,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    onFilesSelected(files);
  };

  // When selecting a tag filter, clear shared filter
  const handleTagSelect = (filter: 'all' | 'tagged-me' | 'tagged-others') => {
    onTagFilterChange(filter);
    if (filter !== 'all') {
      onSharedFilterChange('none');
    }
  };

  // When selecting a shared filter, clear tag filter to 'all'
  const handleSharedSelect = (filter: 'shared-with-me' | 'shared-by-me') => {
    onSharedFilterChange(filter);
    onTagFilterChange('all');
  };

  // Check if we're viewing all (no special filter active)
  const isAllMemoriesActive = tagFilter === 'all' && sharedFilter === 'none';

  const handleAllMemories = () => {
    onTagFilterChange('all');
    onSharedFilterChange('none');
  };

  return (
    <div className="sticky top-4 space-y-3">
      {/* Upload Memories Section */}
      <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="create">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-3 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-sm">
                <Upload className="h-4 w-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900">Upload Memories</h3>
                <p className="text-[11px] text-gray-500">Add photos, videos & more</p>
              </div>
            </div>

            {/* Compact Drag & Drop Area */}
            <div
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onClick={() => document.getElementById('vault-file-input')?.click()}
              className={cn(
                "border-2 border-dashed rounded-xl p-3 text-center cursor-pointer transition-all duration-200 bg-gradient-to-br from-orange-50/50 to-amber-50/30",
                isDragging
                  ? "border-primary bg-primary/5 shadow-md"
                  : "border-orange-200 hover:border-primary/40 hover:bg-primary/5"
              )}
            >
              <CloudUpload className="h-6 w-6 mx-auto mb-1 text-orange-400" />
              <p className="text-xs font-medium text-gray-600">
                Drag & drop or click
              </p>
              <input
                id="vault-file-input"
                type="file"
                multiple
                className="hidden"
                onChange={(e) => onFilesSelected(Array.from(e.target.files || []))}
                accept=".mp4,.avi,.mov,.mkv,.webm,.flv,.wmv,.m4v,.3gp,.mp3,.wav,.ogg,.aac,.m4a,.flac,.wma,.opus,.jpg,.jpeg,.png,.gif,.webp,.svg,.bmp,.tiff,.tif,.ico,.pdf,.doc,.docx,.xls,.xlsx,.txt,.rtf,.odt,.ods,.ppt,.pptx,.csv"
              />
            </div>

            <Button
              onClick={onAddStory}
              className="w-full h-9 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-full shadow-sm text-sm"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add Story
            </Button>
          </div>
        </div>
      </PermissionGate>

      {/* Browse Memories Section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-3">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center">
              <FolderOpen className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Browse Memories</h3>
              <p className="text-[11px] text-gray-500">Filter your vault</p>
            </div>
          </div>

          <div className="space-y-1">
            {/* All Memories */}
            <button
              onClick={handleAllMemories}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-200 group text-left",
                isAllMemoriesActive
                  ? "bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 shadow-sm"
                  : "hover:bg-gray-50"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200",
                isAllMemoriesActive
                  ? "bg-gradient-to-br from-orange-400 to-amber-500 shadow-sm"
                  : "bg-gray-100 group-hover:bg-gray-200"
              )}>
                <Grid className={cn(
                  "w-4 h-4",
                  isAllMemoriesActive ? "text-white" : "text-gray-500"
                )} />
              </div>
              <span className={cn(
                "text-sm font-medium flex-1",
                isAllMemoriesActive ? "text-gray-900" : "text-gray-600"
              )}>All Memories</span>
            </button>

            {/* Divider */}
            <div className="my-2 border-t border-gray-100" />

            {/* Tagged Section Label */}
            <p className="px-3 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Tagged</p>

            {/* Tagged In Me */}
            <button
              onClick={() => handleTagSelect('tagged-me')}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-200 group text-left",
                tagFilter === 'tagged-me'
                  ? "bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 shadow-sm"
                  : "hover:bg-gray-50"
              )}
            >
              <div className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200",
                tagFilter === 'tagged-me'
                  ? "bg-gradient-to-br from-blue-500 to-indigo-500 shadow-sm"
                  : "bg-blue-50 group-hover:bg-blue-100"
              )}>
                <UserCheck className={cn(
                  "w-3.5 h-3.5",
                  tagFilter === 'tagged-me' ? "text-white" : "text-blue-600"
                )} />
              </div>
              <span className={cn(
                "text-sm font-medium flex-1",
                tagFilter === 'tagged-me' ? "text-gray-900" : "text-gray-600"
              )}>I'm Tagged In</span>
            </button>

            {/* I Tagged Others */}
            <button
              onClick={() => handleTagSelect('tagged-others')}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-200 group text-left",
                tagFilter === 'tagged-others'
                  ? "bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 shadow-sm"
                  : "hover:bg-gray-50"
              )}
            >
              <div className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200",
                tagFilter === 'tagged-others'
                  ? "bg-gradient-to-br from-blue-500 to-indigo-500 shadow-sm"
                  : "bg-blue-50 group-hover:bg-blue-100"
              )}>
                <Tag className={cn(
                  "w-3.5 h-3.5",
                  tagFilter === 'tagged-others' ? "text-white" : "text-blue-600"
                )} />
              </div>
              <span className={cn(
                "text-sm font-medium flex-1",
                tagFilter === 'tagged-others' ? "text-gray-900" : "text-gray-600"
              )}>My Tags</span>
            </button>

            {/* Divider */}
            <div className="my-2 border-t border-gray-100" />

            {/* Shared Section Label */}
            <p className="px-3 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Shared</p>

            {/* Shared With Me */}
            <button
              onClick={() => handleSharedSelect('shared-with-me')}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-200 group text-left",
                sharedFilter === 'shared-with-me'
                  ? "bg-gradient-to-r from-purple-50 to-violet-50 border border-purple-200 shadow-sm"
                  : "hover:bg-gray-50"
              )}
            >
              <div className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200",
                sharedFilter === 'shared-with-me'
                  ? "bg-gradient-to-br from-purple-500 to-violet-500 shadow-sm"
                  : "bg-purple-50 group-hover:bg-purple-100"
              )}>
                <Inbox className={cn(
                  "w-3.5 h-3.5",
                  sharedFilter === 'shared-with-me' ? "text-white" : "text-purple-600"
                )} />
              </div>
              <span className={cn(
                "text-sm font-medium flex-1",
                sharedFilter === 'shared-with-me' ? "text-gray-900" : "text-gray-600"
              )}>Shared with Me</span>
            </button>

            {/* Shared By Me */}
            <button
              onClick={() => handleSharedSelect('shared-by-me')}
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-200 group text-left",
                sharedFilter === 'shared-by-me'
                  ? "bg-gradient-to-r from-purple-50 to-violet-50 border border-purple-200 shadow-sm"
                  : "hover:bg-gray-50"
              )}
            >
              <div className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200",
                sharedFilter === 'shared-by-me'
                  ? "bg-gradient-to-br from-purple-500 to-violet-500 shadow-sm"
                  : "bg-purple-50 group-hover:bg-purple-100"
              )}>
                <Send className={cn(
                  "w-3.5 h-3.5",
                  sharedFilter === 'shared-by-me' ? "text-white" : "text-purple-600"
                )} />
              </div>
              <span className={cn(
                "text-sm font-medium flex-1",
                sharedFilter === 'shared-by-me' ? "text-gray-900" : "text-gray-600"
              )}>Shared by Me</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
