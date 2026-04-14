import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  X,
  Mic,
  Image,
  Video,
  FileText,
  Tag,
  Edit,
  Trash2,
} from "lucide-react";
import StoryUploadArea from "./StoryUploadArea";
import { TaggedUser } from "@/api/vaultService";
import { UserTagSelector } from "./UserTagSelector";
import { TitleCombobox } from "./TitleCombobox";
import { useAuth } from "@/contexts/AuthContext";

export interface Memory {
  id?: string;
  title: string;
  story?: string;
  type: string;
  relation: string;
  date: string;
  eventTime?: string;
  event: string;
  tags: string[];
  taggedUsers?: TaggedUser[];
  taggedUserIds?: string[]; // Array of user IDs who are tagged (new API format)
  attachments?: File[];
  s3Url?: string;
  thumbnail?: string;
  files?: any[];
}

export const relations = [
  "Father",
  "Mother",
  "Grandfather",
  "Grandmother",
  "Son",
  "Daughter",
  "Brother",
  "Sister",
  "Uncle",
  "Aunt",
  "Cousin",
  "Self",
];

export const events = [
  "Birth",
  "Wedding",
  "Upanayan",
  "Shraddh",
  "Tripindi",
  "Graduation",
  "Achievement",
  "Festival",
  "Celebration",
  "Travel",
  "Ceremony",
  "Other",
];

export const memoryTypes = [
  { value: "photo", label: "Photo", icon: Image },
  { value: "video", label: "Video", icon: Video },
  { value: "audio", label: "Audio", icon: Mic },
  { value: "document", label: "Document", icon: FileText },
];

export const getFileType = (file: File): string => {
  const mimeType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();

  if (mimeType.startsWith('image/')) return 'photo';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';

  if (
    mimeType.startsWith('application/pdf') ||
    mimeType.includes('document') ||
    mimeType.includes('word') ||
    mimeType.includes('excel') ||
    mimeType.includes('spreadsheet') ||
    mimeType.includes('powerpoint') ||
    mimeType.includes('presentation') ||
    mimeType === 'text/plain' ||
    fileName.endsWith('.pdf') ||
    fileName.endsWith('.doc') ||
    fileName.endsWith('.docx') ||
    fileName.endsWith('.xls') ||
    fileName.endsWith('.xlsx') ||
    fileName.endsWith('.ppt') ||
    fileName.endsWith('.pptx') ||
    fileName.endsWith('.txt')
  ) return 'document';

  return 'document';
};

export interface FormData {
  title: string;
  story: string;
  type: string;
  relation: string;
  date: string;
  event: string;
  tags: string[];
  taggedUsers: TaggedUser[];
  attachments: File[];
  collectionId: string | null;
}

interface StoryEditorFormProps {
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  memory?: Memory | null;
  isUploading: boolean;
  isPaused: boolean;
  existingFileUrl: string | null;
  existingFiles: any[];
  onRemoveExistingFile: (fileId: string) => void;
  newTag: string;
  setNewTag: (tag: string) => void;
  onAddTag: () => void;
  onRemoveTag: (tag: string) => void;
  availableMemories: Array<{ id: string; name: string; fileCount: number }>;
  isLoadingMemories: boolean;
  selectedPreviewIndex: number | null;
  setSelectedPreviewIndex: (index: number | null) => void;
  onFilesUploaded: (files: File[]) => void;
  onRemoveAttachment: (index: number) => void;
  onEditFile: (index: number) => void;
}

export const StoryEditorForm: React.FC<StoryEditorFormProps> = ({
  formData,
  setFormData,
  memory,
  isUploading,
  existingFileUrl,
  existingFiles,
  onRemoveExistingFile,
  newTag,
  setNewTag,
  onAddTag,
  onRemoveTag,
  availableMemories,
  isLoadingMemories,
  selectedPreviewIndex,
  setSelectedPreviewIndex,
  onFilesUploaded,
  onRemoveAttachment,
  onEditFile,
}) => {
  const { user } = useAuth();

  return (
    <div className="space-y-2.5 py-2">
      <div className="space-y-1">
        <Label htmlFor="title" className="text-sm font-medium text-foreground">
          Title *
          {!memory && (
            <span className="font-normal text-muted-foreground ml-1">
              {isLoadingMemories
                ? "(Loading existing memories...)"
                : availableMemories.length === 0
                ? "(Enter a name to create your first memory)"
                : `(Enter a name or select from ${availableMemories.length} existing memories)`
              }
            </span>
          )}
        </Label>
        {memory ? (
          <>
            <Input
              id="title"
              value={formData.title}
              disabled
              className="bg-[#F5F0EB] cursor-not-allowed rounded-lg h-10 text-sm"
              placeholder="Enter a meaningful title for this memory..."
            />
            <p className="text-[11px] text-muted-foreground">
              Memory name cannot be changed during edit
            </p>
          </>
        ) : (
          <div className="[&_input]:bg-[#F5F0EB] [&_input]:rounded-lg [&_input]:h-10 [&_input]:text-sm [&_input]:placeholder:text-muted-foreground/60">
            <TitleCombobox
              value={formData.title}
              collectionId={formData.collectionId}
              onChange={(title, collectionId) =>
                setFormData((prev) => ({ ...prev, title, collectionId }))
              }
              collections={availableMemories}
            />
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-medium uppercase text-muted-foreground tracking-wide">
          MEMORY TYPE
        </Label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {memoryTypes.map((type) => (
            <Button
              key={type.value}
              variant={formData.type === type.value ? "primary" : "outline"}
              onClick={() =>
                setFormData((prev) => ({ ...prev, type: type.value }))
              }
              className={`flex items-center justify-center gap-1.5 h-9 rounded-full text-sm ${
                formData.type === type.value
                  ? "bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 border-transparent text-white"
                  : "bg-secondary/10 hover:bg-secondary/20 border-secondary/30 text-secondary"
              }`}
              disabled={isUploading}
            >
              <type.icon className="h-3.5 w-3.5" />
              <span className="font-medium">{type.label}</span>
            </Button>
          ))}
        </div>
        {formData.attachments.length > 0 && (
          <div className="mt-1.5 p-1.5 bg-muted/20 rounded-lg">
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-24 overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
              {formData.attachments
                .filter(file => {
                  const fileType = getFileType(file);
                  return fileType === formData.type;
                })
                .map((file) => {
                  const actualIndex = formData.attachments.indexOf(file);
                  const fileType = getFileType(file);
                  const TypeIcon = memoryTypes.find(t => t.value === fileType)?.icon || FileText;

                  return (
                    <div
                      key={actualIndex}
                      className="relative group aspect-square rounded-md overflow-hidden border border-muted hover:border-primary transition-colors cursor-pointer"
                      onClick={() => setSelectedPreviewIndex(actualIndex)}
                    >
                      {fileType === 'photo' ? (
                        <img
                          src={URL.createObjectURL(file)}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-background flex flex-col items-center justify-center gap-1 p-1">
                          <TypeIcon className="h-4 w-4 text-muted-foreground" />
                          <span className="text-[9px] text-center truncate w-full">{file.name}</span>
                        </div>
                      )}

                      <button
                        className="absolute top-0.5 right-0.5 p-0.5 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFormData(prev => ({
                            ...prev,
                            attachments: prev.attachments.filter((_, i) => i !== actualIndex)
                          }));
                        }}
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  );
                })}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {formData.attachments.filter(f => getFileType(f) === formData.type).length} {memoryTypes.find(t => t.value === formData.type)?.label.toLowerCase()} files
            </p>
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-medium uppercase text-muted-foreground tracking-wide">
          ATTACHMENTS
        </Label>

        <StoryUploadArea
          onFilesUploaded={onFilesUploaded}
          memoryType={formData.type}
          disabled={isUploading}
          mode={existingFileUrl ? 'add-more' : 'initial'}
        />

        {existingFileUrl && (
          <p className="text-[11px] text-muted-foreground">
            Upload new files to add to this memory
          </p>
        )}

        {existingFiles.length > 0 && (
          <div className="mt-1.5 space-y-1">
            <Label className="text-xs font-medium">Existing Files ({existingFiles.length})</Label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 p-1.5 bg-muted/20 rounded-lg max-h-36 overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
              {existingFiles.map((file) => {
                const fileType = file.fileType?.toLowerCase() || 'document';
                const TypeIcon = fileType === 'image' ? Image :
                               fileType === 'video' ? Video :
                               fileType === 'audio' ? Mic : FileText;

                return (
                  <div
                    key={file.id}
                    className={`relative group rounded-lg overflow-hidden border-2 border-muted hover:border-primary transition-colors ${
                      fileType === 'audio' || fileType === 'video' ? 'aspect-auto' : 'aspect-square'
                    }`}
                  >
                    {fileType === 'image' && file.s3Url ? (
                      <img
                        src={file.s3Url}
                        alt={file.name}
                        className="w-full h-full object-cover"
                      />
                    ) : fileType === 'video' && file.s3Url ? (
                      <div className="w-full bg-background p-2">
                        <video controls className="w-full rounded">
                          <source src={file.s3Url} type={file.mimeType || 'video/mp4'} />
                          Your browser does not support the video element.
                        </video>
                        <p className="text-xs text-center text-muted-foreground mt-1 truncate">{file.name}</p>
                      </div>
                    ) : fileType === 'audio' && file.s3Url ? (
                      <div className="w-full bg-background p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <TypeIcon className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                          <span className="text-xs truncate flex-1">{file.name}</span>
                        </div>
                        <audio controls className="w-full h-8">
                          <source src={file.s3Url} type={file.mimeType || 'audio/mpeg'} />
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    ) : (
                      <div className="w-full h-full bg-background flex flex-col items-center justify-center gap-1 p-2">
                        <TypeIcon className="h-8 w-8 text-muted-foreground" />
                        <span className="text-xs text-center truncate w-full">{file.name}</span>
                      </div>
                    )}

                    <button
                      className="absolute top-0.5 right-0.5 p-1 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveExistingFile(file.id);
                      }}
                      title="Remove file"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                    </button>

                    {fileType !== 'audio' && fileType !== 'video' && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[8px] p-0.5 truncate">
                        {file.name}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Hover to remove files
            </p>
          </div>
        )}
      </div>

      <div className="space-y-1">
        <Label htmlFor="story" className="text-xs font-medium uppercase text-muted-foreground tracking-wide">
          YOUR STORY
        </Label>
        <Textarea
          id="story"
          value={formData.story}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, story: e.target.value }))
          }
          placeholder="Share the story behind this memory..."
          rows={2}
          className="rounded-lg border border-muted-foreground/30 resize-none text-sm"
        />
      </div>

      <Separator className="my-1" />

      <div className="space-y-1.5">
        <Label className="text-xs font-medium uppercase text-muted-foreground tracking-wide">
          DETAILS
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Family Member</Label>
            <Select
              value={formData.relation}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, relation: value }))
              }
            >
              <SelectTrigger className="rounded-lg h-9 text-sm">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                {relations.map((relation) => (
                  <SelectItem key={relation} value={relation} className="text-sm">
                    {relation}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="date" className="text-xs text-muted-foreground">Year</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, date: e.target.value }))
              }
              max={new Date().toISOString().split('T')[0]}
              className="rounded-lg h-9 text-sm"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Event Type</Label>
            <Select
              value={formData.event}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, event: value }))
              }
            >
              <SelectTrigger className="rounded-lg h-9 text-sm">
                <SelectValue placeholder="Select event" />
              </SelectTrigger>
              <SelectContent>
                {events.map((event) => (
                  <SelectItem key={event} value={event} className="text-sm">
                    {event}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <Label className="text-sm font-medium">Tags</Label>
        <div className="flex gap-1.5">
          <div className="flex-1">
            <Input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && onAddTag()}
              onBlur={() => {
                if (newTag.trim()) {
                  onAddTag();
                }
              }}
              placeholder="Add a tag..."
              maxLength={20}
              className={`h-9 text-sm ${newTag.includes(' ') ? 'border-destructive focus-visible:ring-destructive' : ''}`}
            />
            {newTag.trim() && (
              <p className={`text-[11px] mt-0.5 ${newTag.includes(' ') ? 'text-destructive' : 'text-muted-foreground'}`}>
                {newTag.trim().length}/20
                {newTag.includes(' ') && ' • No spaces allowed'}
              </p>
            )}
          </div>
          <Button onClick={onAddTag} variant="outline" className="h-9 w-9 p-0">
            <Tag className="h-4 w-4" />
          </Button>
        </div>
        {formData.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {formData.tags.map((tag, index) => (
              <Badge key={index} variant="secondary" className="gap-0.5 text-[11px] py-0 px-1.5">
                {tag}
                <button
                  type="button"
                  className="hover:text-destructive"
                  onClick={() => onRemoveTag(tag)}
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Tag People */}
      <div className="space-y-1">
        <Label className="text-sm font-medium">Tag People</Label>
        <UserTagSelector
          selectedUsers={formData.taggedUsers}
          onUsersChange={(users) => setFormData(prev => ({ ...prev, taggedUsers: users }))}
          placeholder="Search FamilyaConnect users..."
          disabled={isUploading}
          excludeUserId={user?.id}
        />
      </div>

      {selectedPreviewIndex !== null &&
        formData.attachments[selectedPreviewIndex] && (
              <div className="bg-muted/20 rounded-lg p-2">
                <div className="flex justify-between items-center mb-1.5">
                  <p className="text-xs font-medium">Preview</p>
                  <div className="flex gap-1">
                    {formData.attachments[
                      selectedPreviewIndex
                    ].type.startsWith("image/") && (
                      <Button
                        size="sm"
                        variant="glassmorphic"
                        onClick={() => onEditFile(selectedPreviewIndex)}
                        className="font-semibold h-6 text-[11px] px-2"
                      >
                        <Edit className="h-3 w-3 mr-0.5" />
                        Edit
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="glassmorphic"
                      onClick={() => onRemoveAttachment(selectedPreviewIndex)}
                      className="font-semibold text-destructive hover:text-destructive h-6 text-[11px] px-2"
                    >
                      <Trash2 className="h-3 w-3 mr-0.5" />
                      Delete
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-center h-32 bg-background rounded border">
                  {formData.attachments[
                    selectedPreviewIndex
                  ].type.startsWith("image/") ? (
                    <img
                      src={URL.createObjectURL(
                        formData.attachments[selectedPreviewIndex]
                      )}
                      alt={formData.attachments[selectedPreviewIndex].name}
                      className="max-h-full max-w-full object-contain rounded"
                    />
                  ) : formData.attachments[
                      selectedPreviewIndex
                    ].type.startsWith("video/") ? (
                    <video
                      src={URL.createObjectURL(
                        formData.attachments[selectedPreviewIndex]
                      )}
                      controls
                      className="max-h-full max-w-full rounded"
                    />
                  ) : formData.attachments[
                      selectedPreviewIndex
                    ].type.startsWith("audio/") ? (
                    <div className="flex flex-col items-center gap-1.5">
                      <Mic className="h-8 w-8 text-muted-foreground" />
                      <p className="text-xs text-center truncate max-w-[200px]">
                        {formData.attachments[selectedPreviewIndex].name}
                      </p>
                      <audio controls className="w-full max-w-[200px] h-8">
                        <source
                          src={URL.createObjectURL(
                            formData.attachments[selectedPreviewIndex]
                          )}
                        />
                      </audio>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1.5">
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <p className="text-xs text-center truncate max-w-[200px]">
                        {formData.attachments[selectedPreviewIndex].name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {(
                          formData.attachments[selectedPreviewIndex].size /
                          1024 /
                          1024
                        ).toFixed(2)}{" "}
                        MB
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

      {formData.attachments.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {formData.attachments.map((file, index) => (
            <div
              key={index}
              className={`relative flex-shrink-0 cursor-pointer rounded border-2 overflow-hidden ${
                selectedPreviewIndex === index
                  ? "border-primary"
                  : "border-muted hover:border-muted-foreground"
              }`}
              onClick={() => setSelectedPreviewIndex(index)}
            >
              {file.type.startsWith("image/") ? (
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  className="w-11 h-11 object-cover"
                />
              ) : file.type.startsWith("video/") ? (
                <div className="w-11 h-11 bg-muted flex items-center justify-center">
                  <Video className="h-4 w-4 text-muted-foreground" />
                </div>
              ) : file.type.startsWith("audio/") ? (
                <div className="w-11 h-11 bg-muted flex items-center justify-center">
                  <Mic className="h-4 w-4 text-muted-foreground" />
                </div>
              ) : (
                <div className="w-11 h-11 bg-muted flex items-center justify-center">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </div>
              )}

              <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] px-0.5 text-center">
                {index + 1}
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveAttachment(index);
                }}
                className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-3.5 h-3.5 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
              >
                <X className="h-2 w-2" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StoryEditorForm;
