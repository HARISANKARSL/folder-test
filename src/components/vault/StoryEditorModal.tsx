import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2,
  Pause,
  Play,
  ChevronLeft,
  Camera,
  Video,
  Music,
  X,
  Sparkles,
  Search,
  Check
} from "lucide-react";
import EnhancedFilePreviewModal from "./EnhancedFilePreviewModal";
import vaultService, { ItemType, TaggedUser } from "@/api/vaultService";
import * as tus from "tus-js-client";
import {
  createTUSUpload,
  removeTUSUploadSession,
  clearAllTUSData,
  getTUSStorageUsage
} from "@/services/tusUploadService";
import { StoryEditorForm, getFileType, Memory, FormData } from "./StoryEditorForm";

interface StoryEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  memory?: Memory | null;
  initialFiles?: File[];
  initialType?: string;
}

export const StoryEditorModal: React.FC<StoryEditorModalProps> = ({
  isOpen,
  onClose,
  memory,
  initialFiles,
  initialType,
}) => {
  const [formData, setFormData] = useState<FormData>({
    title: "",
    story: "",
    type: "photo",
    relation: "Self",
    date: new Date().toISOString().split('T')[0],
    event: "",
    tags: [],
    taggedUsers: [],
    attachments: [],
    collectionId: null,
  });
  const [existingFileUrl, setExistingFileUrl] = useState<string | null>(null);
  const [existingFiles, setExistingFiles] = useState<any[]>([]);
  const [filesToDelete, setFilesToDelete] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [currentUploadIndex, setCurrentUploadIndex] = useState(0);
  const [activeUpload, setActiveUpload] = useState<tus.Upload | null>(null);
  const [isMetadataSync, setIsMetadataSync] = useState(false);
  const [selectedPreviewIndex, setSelectedPreviewIndex] = useState<number | null>(null);
  const [editingFileIndex, setEditingFileIndex] = useState<number | null>(null);
  const [availableMemories, setAvailableMemories] = useState<Array<{ id: string; name: string; fileCount: number }>>([]);
  const [isLoadingMemories, setIsLoadingMemories] = useState(false);
  const [initialFormData, setInitialFormData] = useState<typeof formData | null>(null);
  const [initialExistingFilesCount, setInitialExistingFilesCount] = useState<number>(0);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [customFileNames, setCustomFileNames] = useState<Record<number, string>>({});
  const [place, setPlace] = useState("");
  const [templateLink, setTemplateLink] = useState("");
  const [searchUserQuery, setSearchUserQuery] = useState("");
  const [availableUsers, setAvailableUsers] = useState<TaggedUser[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (currentStep === 4 && availableUsers.length === 0) {
      vaultService.lookupHeritageUsers(undefined, 0, 50).then(res => {
        if (res.success && res.data) {
          setAvailableUsers(res.data.map((u: any) => ({ userId: u.id, userName: u.name, userEmail: u.email })));
        }
      }).catch(err => console.error(err));
    }
  }, [currentStep, availableUsers.length]);

  useEffect(() => {
    // Clean up when modal closes
    if (!isOpen) {
      const usage = getTUSStorageUsage();
      if (usage.count > 0) {
        console.log(`[TUS] Modal closing with ${usage.count} active sessions, cleaning up...`);
        clearAllTUSData();
      }

      setInitialFormData(null);
      setInitialExistingFilesCount(0);
    }
  }, [isOpen]);

  const hasChanges = () => {
    if (!initialFormData) return true;

    if (formData.attachments.length !== initialFormData.attachments.length) return true;

    if (formData.attachments.length > 0) return true;

    if (filesToDelete.length > 0) return true;

    if (existingFiles.length !== initialExistingFilesCount) return true;

    if (formData.title !== initialFormData.title) return true;
    if (formData.type !== initialFormData.type) return true;
    if (formData.story !== initialFormData.story) return true;
    if (formData.relation !== initialFormData.relation) return true;
    if (formData.date !== initialFormData.date) return true;
    if (formData.event !== initialFormData.event) return true;

    // Check for tags changes
    if (formData.tags.length !== initialFormData.tags.length) return true;
    if (formData.tags.some((tag, i) => tag !== initialFormData.tags[i])) return true;

    // Check for tagged users changes
    if (formData.taggedUsers.length !== initialFormData.taggedUsers.length) return true;
    if (formData.taggedUsers.some((user, i) => user.userId !== initialFormData.taggedUsers[i]?.userId)) return true;

    return false;
  };

  useEffect(() => {
    const fetchMemories = async () => {
      setIsLoadingMemories(true);
      try {
        const response = await vaultService.getFoldersWithCovers();
        if (response.success && response.data) {
          const memories = response.data.map(folder => ({
            id: folder.id,
            name: folder.name,
            fileCount: folder.totalCount || 0,
          }));
          setAvailableMemories(memories);
        }
      } catch (error) {
        setAvailableMemories([]);
      } finally {
        setIsLoadingMemories(false);
      }
    };

    if (isOpen) {
      fetchMemories();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!formData.collectionId && !memory) {
      if (existingFiles.length > 0) {
        setExistingFiles([]);
        setFilesToDelete([]);

        setFormData((prev) => ({
          ...prev,
          story: "",
          relation: "Self",
          event: "",
          tags: [],
          taggedUsers: [],
        }));
      }
    }
  }, [formData.collectionId, memory]);

  useEffect(() => {
    const fetchSelectedMemoryDetails = async () => {
      if (!formData.collectionId || memory) return;

      try {
        setIsSaving(true);

        const folderResponse = await vaultService.getFolderById(formData.collectionId);
        if (!folderResponse.success) return;

        const folderData = folderResponse.data;

        const contentsResponse = await vaultService.getFolderContents(formData.collectionId);
        if (!contentsResponse.success) return;

        // Handle new API response structure: { folder, contents }
        const contentsData = contentsResponse.data;
        const files = contentsData?.contents
          ? contentsData.contents.filter(item => item.itemType === 'FILE')
          : (Array.isArray(contentsData) ? contentsData.filter(item => item.itemType === 'FILE') : []);

        const filesWithUrls = await Promise.all(
          files.map(async (file: any) => {
            try {
              const urlResponse = await vaultService.getCdnDownloadUrl(file.id);
              return {
                ...file,
                s3Url: urlResponse.success ? urlResponse.data.url : undefined,
              };
            } catch (error) {
              return file;
            }
          })
        );

        // Get taggedUserIds from folder contents response and show IDs directly
        let taggedUsers: TaggedUser[] = [];
        const folderFromContents = contentsData?.folder;
        const taggedUserIds: string[] = (folderFromContents as any)?.taggedUserIds || (folderData as any).taggedUserIds || [];

        // Convert taggedUserIds to TaggedUser objects with ID as display name
        if (taggedUserIds.length > 0) {
          taggedUsers = taggedUserIds.map(id => ({
            userId: id,
            userName: id, // Show ID directly as the name
          }));
        }

        const updatedFormData = {
          ...formData,
          story: folderData.eventDescription || formData.story,
          relation: folderData.familyMember || formData.relation,
          event: folderData.eventType || formData.event,
          tags: folderData.tags || formData.tags,
          taggedUsers: taggedUsers,
          date: folderData.eventTime
            ? new Date(folderData.eventTime).toISOString().split('T')[0]
            : formData.date,
        };

        setFormData(updatedFormData);
        setExistingFiles(filesWithUrls);
        setFilesToDelete([]);

        setInitialFormData(JSON.parse(JSON.stringify(updatedFormData)));
        setInitialExistingFilesCount(filesWithUrls.length);
      } catch (error) {
        toast({
          title: "Failed to load memory",
          description: "Could not fetch memory details. You can still add files.",
          variant: "destructive",
        });
      } finally {
        setIsSaving(false);
      }
    };

    fetchSelectedMemoryDetails();
  }, [formData.collectionId]);

  useEffect(() => {
    const initializeFormData = async () => {
      if (memory) {
        const dateValue = memory.eventTime
          ? new Date(memory.eventTime).toISOString().split('T')[0]
          : memory.date || '';

        // Fetch folder contents to get taggedUserIds from the API
        let taggedUsers: TaggedUser[] = memory.taggedUsers || [];

        try {
          // Fetch folder contents to get the latest taggedUserIds
          const folderContentsResponse = await vaultService.getFolderContents(memory.id);
          if (folderContentsResponse.success && folderContentsResponse.data?.folder) {
            const folderData = folderContentsResponse.data.folder;
            const taggedUserIds: string[] = (folderData as any).taggedUserIds || [];

            // Convert taggedUserIds to TaggedUser objects with ID as display name
            if (taggedUserIds.length > 0) {
              taggedUsers = taggedUserIds.map(id => ({
                userId: id,
                userName: id, // Show ID directly as the name
              }));
            }
          }
        } catch (error) {
          console.error('[StoryEditorModal] Error fetching folder contents for tagged users:', error);
        }

        const memoryFormData = {
          title: memory.title || "",
          story: memory.story || "",
          type: "photo",
          relation: memory.relation || "",
          date: dateValue,
          event: memory.event || "",
          tags: memory.tags || [],
          taggedUsers: taggedUsers,
          attachments: memory.attachments || [],
          collectionId: null,
        };

        setFormData(memoryFormData);
        setExistingFileUrl(memory.s3Url || memory.thumbnail || null);

        const memoryFiles = (memory.files && Array.isArray(memory.files)) ? memory.files : [];
        setExistingFiles(memoryFiles);
        setFilesToDelete([]);

        // Set initialFormData after loading memory data so we can correctly compare for tag changes
        setInitialFormData(JSON.parse(JSON.stringify(memoryFormData)));
        setInitialExistingFilesCount(memoryFiles.length);
      } else {
        const initialAttachments = initialFiles || [];
        const initialMemoryType = initialType || "photo";

        const newFormData = {
          title: "",
          story: "",
          type: initialMemoryType,
          relation: "Self",
          date: new Date().toISOString().split('T')[0],
          event: "",
          tags: [],
          taggedUsers: [],
          attachments: initialAttachments,
          collectionId: null,
        };

        setFormData(newFormData);
        setExistingFileUrl(null);
        setExistingFiles([]);
        setFilesToDelete([]);

        // Set initialFormData for new memory
        setInitialFormData(JSON.parse(JSON.stringify(newFormData)));
        setInitialExistingFilesCount(0);
      }

      setIsSaving(false);
      setIsUploading(false);
      setUploadProgress(0);
      setSelectedPreviewIndex(null);
      setEditingFileIndex(null);
    };

    initializeFormData();
  }, [memory, isOpen, initialFiles, initialType]);

  const handleFilesUploaded = (files: File[]) => {
    const detectedType = files.length > 0 ? getFileType(files[0]) : formData.type;

    setFormData((prev) => ({
      ...prev,
      type: detectedType,
      attachments: [...prev.attachments, ...files],
    }));

    if (formData.collectionId) {
      toast({
        title: "Adding to existing memory",
        description: `Files will be added to "${formData.title}"`,
      });
    }

    setSelectedPreviewIndex(formData.attachments.length);
  };

  const handleEditFile = (index: number) => {
    const file = formData.attachments[index];
    if (file && file.type.startsWith("image/")) {
      setEditingFileIndex(index);
    }
  };

  const handleSaveEditedFile = (editedFile: File) => {
    if (editingFileIndex !== null) {
      setFormData((prev) => {
        const newAttachments = [...prev.attachments];
        newAttachments[editingFileIndex] = editedFile;
        return { ...prev, attachments: newAttachments };
      });

      toast({
        title: "Photo edited",
        description: "Your changes have been saved",
      });
    }
    setEditingFileIndex(null);
  };

  const removeExistingFile = (fileId: string) => {
    if (existingFiles.length === 1 && formData.attachments.length === 0) {
      toast({
        title: "Cannot remove last file",
        description: "Delete the memory from the main view instead",
        variant: "destructive",
      });
      return;
    }

    setFilesToDelete(prev => [...prev, fileId]);
    setExistingFiles(prev => prev.filter(file => file.id !== fileId));

    toast({
      title: "File marked for deletion",
      description: "Will be removed on save",
    });
  };

  const removeAttachment = (index: number) => {
    if (memory && memory.id && formData.attachments.length === 1 && existingFiles.length === 0) {
      toast({
        title: "Cannot remove last file",
        description: "Delete the memory from the main view instead",
        variant: "destructive",
      });
      return;
    }

    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));

    if (selectedPreviewIndex === index) {
      setSelectedPreviewIndex(null);
    } else if (selectedPreviewIndex !== null && selectedPreviewIndex > index) {
      setSelectedPreviewIndex(selectedPreviewIndex - 1);
    }
  };

  const addTag = () => {
    const trimmedTag = newTag.trim();

    if (!trimmedTag) {
      return;
    }

    if (trimmedTag.includes(' ')) {
      toast({
        title: "Invalid tag",
        description: "Tags must be a single word without spaces",
        variant: "destructive",
      });
      return;
    }

    if (trimmedTag.length > 20) {
      toast({
        title: "Tag too long",
        description: "Tags must be 20 characters or less",
        variant: "destructive",
      });
      return;
    }

    if (formData.tags.includes(trimmedTag)) {
      toast({
        title: "Duplicate tag",
        description: "This tag has already been added",
        variant: "destructive",
      });
      return;
    }

    setFormData((prev) => ({
      ...prev,
      tags: [...prev.tags, trimmedTag],
    }));
    setNewTag("");
  };

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleSave = async () => {
    if (newTag.trim()) {
      const trimmedTag = newTag.trim();

      if (!trimmedTag.includes(' ') &&
        trimmedTag.length <= 20 &&
        !formData.tags.includes(trimmedTag)) {
        setFormData((prev) => ({
          ...prev,
          tags: [...prev.tags, trimmedTag],
        }));
      }
      setNewTag("");
    }

    const trimmedStory = formData.story?.trim() || '';

    if (!formData.title.trim()) {
      toast({
        title: "Title required",
        description: "Please enter a title for this memory",
        variant: "destructive",
      });
      return;
    }

    if (formData.title.length > 255) {
      toast({
        title: "Memory name too long",
        description: "Please use a shorter name (maximum 255 characters)",
        variant: "destructive",
      });
      return;
    }

    if (!formData.type) {
      toast({
        title: "Memory type required",
        description: "Please select the type of memory you're adding",
        variant: "destructive",
      });
      return;
    }

    const totalFiles = existingFiles.length + formData.attachments.length;
    if (totalFiles === 0 && !existingFileUrl) {
      toast({
        title: "No files attached",
        description: "Please upload at least one file to create a memory",
        variant: "destructive",
      });
      return;
    }

    if (memory && memory.id) {
      if (existingFiles.length === 0 && formData.attachments.length === 0) {
        toast({
          title: "Cannot save without files",
          description: "Removing all files will delete the entire memory. Please keep at least one file or cancel to discard changes.",
          variant: "destructive",
        });
        return;
      }

      setIsSaving(true);
      try {
        const finalTags = newTag.trim() &&
          !newTag.includes(' ') &&
          newTag.trim().length <= 20 &&
          !formData.tags.includes(newTag.trim())
          ? [...formData.tags, newTag.trim()]
          : formData.tags;

        for (const fileId of filesToDelete) {
          try {
            await vaultService.moveToTrash(fileId, ItemType.FILE);
          } catch (error) {
            console.error(`Failed to delete file ${fileId}:`, error);
          }
        }

        await vaultService.updateFolderMetadata(memory.id, {
          title: formData.title,
          name: formData.title,
          familyMember: formData.relation,
          eventType: formData.event,
          tags: finalTags,
          eventDescription: trimmedStory || undefined,
          eventTime: formData.date ? `${formData.date}T00:00:00Z` : new Date().toISOString(),
        });

        const existingFileIds = existingFiles.map(f => f.id);

        if (existingFileIds.length > 0) {
          const inheritanceMetadata = {
            title: formData.title,
            familyMember: formData.relation,
            eventType: formData.event,
            tags: finalTags,
            eventDescription: trimmedStory || undefined,
            eventTime: formData.date ? `${formData.date}T00:00:00Z` : new Date().toISOString(),
          };

          const { successful, failed } = await inheritMetadataToFiles(
            memory.id,
            existingFileIds,
            inheritanceMetadata
          );

          if (failed.length > 0) {
            console.warn(`[StoryEditor] Failed to update metadata for ${failed.length} files:`, failed);
          }
        }

        if (formData.attachments.length > 0) {
          setIsUploading(true);
          setCurrentUploadIndex(0);

          const uploads: tus.Upload[] = [];
          const firstImageFile = formData.attachments.find(file => file.type.startsWith('image/'));

          for (let i = 0; i < formData.attachments.length; i++) {
            const file = formData.attachments[i];
            setCurrentUploadIndex(i);

            const isCover = (existingFiles.length === 0 && firstImageFile === file);

            const metadata = {
              filename: file.name,
              filetype: file.type,
              feature: 'vault',
              parentId: memory.id,
              ...(isCover && { isCoverImage: 'true' }),
            };

            const tusUpload = await createTUSUpload({
              file,
              metadata,
              onProgress: (bytesUploaded, bytesTotal) => {
                const filesCompleted = i;
                const totalFiles = formData.attachments.length;
                const currentFileProgress = (bytesUploaded / bytesTotal);
                const overallProgress = ((filesCompleted + currentFileProgress) / totalFiles) * 100;
                setUploadProgress(Math.round(overallProgress));
              },
              onSuccess: async (uploadUrl) => {
              },
              onError: (error) => {
                throw error;
              },
            });

            uploads.push(tusUpload);
            setActiveUpload(tusUpload);

            await new Promise<void>((resolve, reject) => {
              tusUpload.start();

              const originalOnSuccess = tusUpload.options.onSuccess;
              tusUpload.options.onSuccess = function () {
                originalOnSuccess?.call(this);

                const uploadUrl = tusUpload.url;
                if (uploadUrl) {
                  removeTUSUploadSession(uploadUrl);
                }

                resolve();
              };

              const originalOnError = tusUpload.options.onError;
              tusUpload.options.onError = function (error) {
                originalOnError?.call(this, error);
                reject(error);
              };
            });
          }

          setIsMetadataSync(true);

          const currentFileIds = await getFolderFileIds(memory.id);

          if (currentFileIds.length > 0) {
            const inheritanceMetadata = {
              title: formData.title,
              familyMember: formData.relation,
              eventType: formData.event,
              tags: finalTags,
              eventDescription: trimmedStory || undefined,
              eventTime: formData.date ? `${formData.date}T00:00:00Z` : new Date().toISOString(),
            };

            await inheritMetadataToFiles(
              memory.id,
              currentFileIds,
              inheritanceMetadata,
              (current, total) => {
                const metadataProgress = 90 + Math.round((current / total) * 10);
                setUploadProgress(metadataProgress);
              }
            );
          }

          setIsMetadataSync(false);
          setUploadProgress(100);
        }

        // Handle tagged users - add new tags and remove old tags
        try {
          const initialTaggedUserIds = new Set(
            (initialFormData?.taggedUsers || []).map(u => u.userId)
          );
          const currentTaggedUserIds = new Set(
            formData.taggedUsers.map(u => u.userId)
          );

          // Find users to remove (in initial but not in current)
          const usersToRemove = [...initialTaggedUserIds].filter(
            id => !currentTaggedUserIds.has(id)
          );

          // Find users to add (in current but not in initial)
          const usersToAdd = [...currentTaggedUserIds].filter(
            id => !initialTaggedUserIds.has(id)
          );

          // Remove tags for users who were untagged
          for (const userId of usersToRemove) {
            try {
              await vaultService.removeTag(memory.id, userId);
            } catch (removeError) {
              console.error(`[StoryEditor] Failed to remove tag for user ${userId}:`, removeError);
            }
          }

          // Add tags for new users
          if (usersToAdd.length > 0) {
            try {
              await vaultService.tagItem(memory.id, usersToAdd);
            } catch (addError) {
              console.error('[StoryEditor] Failed to add tags:', addError);
            }
          }
        } catch (tagError) {
          console.error('[StoryEditor] Error handling tagged users:', tagError);
        }

        // Determine appropriate success message based on what changed
        const newFilesCount = formData.attachments.length;
        const deletedFilesCount = filesToDelete.length;
        let updateDescription = "";

        if (newFilesCount > 0 && deletedFilesCount > 0) {
          updateDescription = `${newFilesCount} file${newFilesCount > 1 ? 's' : ''} added, ${deletedFilesCount} removed`;
        } else if (newFilesCount > 0) {
          updateDescription = `${newFilesCount} new file${newFilesCount > 1 ? 's' : ''} added and details updated`;
        } else if (deletedFilesCount > 0) {
          updateDescription = `${deletedFilesCount} file${deletedFilesCount > 1 ? 's' : ''} removed and details updated`;
        } else {
          updateDescription = "Memory details have been saved successfully";
        }

        toast({
          title: "Memory updated",
          description: updateDescription,
        });

        setTimeout(() => {
          onClose();
        }, 500);

        return;
      } catch (error: any) {
        let errorMessage = error?.response?.data?.message || error.message || 'Failed to update memory';

        if (errorMessage.includes('Title must not exceed 500 characters') ||
          errorMessage.includes('Folder name must not exceed 255 characters')) {
          errorMessage = 'Memory name is too long. Please use a shorter name (maximum 255 characters).';
        }

        toast({
          title: "Update failed",
          description: errorMessage,
          variant: "destructive",
        });
        setIsSaving(false);
        setIsUploading(false);
        return;
      } finally {
        setIsSaving(false);
        setIsUploading(false);
        setUploadProgress(0);
        setIsPaused(false);
        setCurrentUploadIndex(0);
      }
    }

    setIsSaving(true);

    let folderId: string | null = null;
    let isNewFolder = false;

    try {
      const finalTags = newTag.trim() &&
        !newTag.includes(' ') &&
        newTag.trim().length <= 20 &&
        !formData.tags.includes(newTag.trim())
        ? [...formData.tags, newTag.trim()]
        : formData.tags;

      const eventTime = formData.date ? `${formData.date}T00:00:00Z` : new Date().toISOString();

      if (formData.collectionId) {
        folderId = formData.collectionId;

        await vaultService.updateFolderMetadata(folderId, {
          familyMember: formData.relation || undefined,
          eventType: formData.event || undefined,
          tags: finalTags.length > 0 ? finalTags : undefined,
          eventDescription: trimmedStory || undefined,
          eventTime: eventTime,
        });
      } else {
        const folderResponse = await vaultService.createFolder({
          name: formData.title,
          parentId: null,
          title: formData.title,
          familyMember: formData.relation,
          eventType: formData.event,
          tags: finalTags,
          eventDescription: trimmedStory || undefined,
          eventTime: eventTime,
        });

        if (!folderResponse.success) {
          throw new Error(folderResponse.message || 'Failed to create memory folder');
        }

        if (!folderResponse.data?.id) {
          throw new Error('Folder created but no ID returned from server');
        }

        folderId = folderResponse.data.id;
        isNewFolder = true;

        if (!folderId || folderId === 'null' || folderId === 'undefined') {
          throw new Error('Invalid folder ID received from server');
        }
      }

      setIsUploading(true);
      setCurrentUploadIndex(0);

      const uploads: tus.Upload[] = [];

      const firstImageFile = formData.attachments.find(file =>
        file.type.startsWith('image/')
      );

      for (let i = 0; i < formData.attachments.length; i++) {
        const file = formData.attachments[i];
        setCurrentUploadIndex(i);

        const isCover = firstImageFile === file;

        if (!folderId) {
          throw new Error('Cannot upload file: folder ID is missing');
        }

        const finalName = customFileNames[i] !== undefined ? customFileNames[i] : (formData.title || file.name);
        const metadata = {
          filename: finalName,
          filetype: file.type,
          feature: 'vault',
          parentId: folderId,
          ...(isCover && { isCoverImage: 'true' }),
        };

        if (!metadata.parentId || metadata.parentId === 'null') {
          throw new Error(`Invalid parentId for file ${file.name}`);
        }

        const tusUpload = await createTUSUpload({
          file,
          metadata,
          onProgress: (bytesUploaded, bytesTotal) => {
            const filesCompleted = i;
            const totalFiles = formData.attachments.length;
            const currentFileProgress = (bytesUploaded / bytesTotal);
            const overallProgress = ((filesCompleted + currentFileProgress) / totalFiles) * 100;
            setUploadProgress(Math.round(overallProgress));
          },
          onSuccess: async (uploadUrl) => {
          },
          onError: (error) => {
            throw error;
          },
        });

        uploads.push(tusUpload);
        setActiveUpload(tusUpload);

        await new Promise<void>((resolve, reject) => {
          tusUpload.start();

          const originalOnSuccess = tusUpload.options.onSuccess;
          tusUpload.options.onSuccess = function () {
            originalOnSuccess?.call(this);

            const uploadUrl = tusUpload.url;
            if (uploadUrl) {
              removeTUSUploadSession(uploadUrl);
            }

            resolve();
          };

          const originalOnError = tusUpload.options.onError;
          tusUpload.options.onError = function (error) {
            originalOnError?.call(this, error);
            reject(error);
          };
        });
      }

      setIsMetadataSync(true);

      await new Promise(resolve => setTimeout(resolve, 2000));

      const uploadedFileIds = await getFolderFileIds(folderId);

      if (uploadedFileIds.length > 0) {
        const inheritanceMetadata = {
          title: formData.title,
          familyMember: formData.relation,
          eventType: formData.event,
          tags: finalTags,
          eventDescription: trimmedStory || undefined,
          eventTime: eventTime,
        };

        const { successful, failed } = await inheritMetadataToFiles(
          folderId,
          uploadedFileIds,
          inheritanceMetadata,
          (current, total) => {
            const metadataProgress = 90 + Math.round((current / total) * 10);
            setUploadProgress(metadataProgress);
          }
        );

        if (failed.length > 0) {
          console.warn(`[StoryEditor] Failed to sync metadata for ${failed.length} files:`, failed);
          toast({
            title: "Partial success",
            description: `${successful.length} files saved successfully, ${failed.length} had metadata sync issues`,
          });
        }
      }

      setIsMetadataSync(false);
      setUploadProgress(100);

      // Handle tagged users - add new tags and remove old tags (for existing memory via dropdown)
      if (formData.collectionId && initialFormData) {
        try {
          const initialTaggedUserIds = new Set(
            (initialFormData.taggedUsers || []).map(u => u.userId)
          );
          const currentTaggedUserIds = new Set(
            formData.taggedUsers.map(u => u.userId)
          );

          // Find users to remove (in initial but not in current)
          const usersToRemove = [...initialTaggedUserIds].filter(
            id => !currentTaggedUserIds.has(id)
          );

          // Find users to add (in current but not in initial)
          const usersToAdd = [...currentTaggedUserIds].filter(
            id => !initialTaggedUserIds.has(id)
          );

          // Remove tags for users who were untagged
          for (const userId of usersToRemove) {
            try {
              await vaultService.removeTag(folderId, userId);
            } catch (removeError) {
              console.error(`[StoryEditor] Failed to remove tag for user ${userId}:`, removeError);
            }
          }

          // Add tags for new users
          if (usersToAdd.length > 0) {
            try {
              await vaultService.tagItem(folderId, usersToAdd);
            } catch (addError) {
              console.error('[StoryEditor] Failed to add tags:', addError);
            }
          }
        } catch (tagError) {
          console.error('[StoryEditor] Error handling tagged users:', tagError);
        }
      } else if (formData.taggedUsers.length > 0) {
        // New memory - just add all selected users as tags
        try {
          const taggedUserIds = formData.taggedUsers.map(u => u.userId);
          await vaultService.tagItem(folderId, taggedUserIds);
        } catch (tagError) {
          console.error('[StoryEditor] Failed to tag users:', tagError);
        }
      }

      // Determine appropriate success message based on what changed
      const filesAdded = formData.attachments.length;
      let toastTitle = "Memory created";
      let toastDescription = "Your family memory has been preserved in the vault";

      if (formData.collectionId) {
        // Editing an existing memory selected from dropdown
        if (filesAdded > 0) {
          toastTitle = "Memory updated";
          toastDescription = `${filesAdded} new file${filesAdded > 1 ? 's' : ''} added and details updated`;
        } else {
          toastTitle = "Memory updated";
          toastDescription = "Memory details have been saved successfully";
        }
      }

      toast({
        title: toastTitle,
        description: toastDescription,
      });

      setTimeout(() => {
        onClose();
      }, 500);

    } catch (error: any) {
      console.error('[StoryEditor] Upload error:', error);

      // Clean up: if we created a new folder but file upload failed, delete it
      // so no empty memory is left behind
      if (isNewFolder && folderId) {
        try {
          await vaultService.moveToTrash(folderId, ItemType.FOLDER);
          console.log('[StoryEditor] Cleaned up empty folder after upload failure:', folderId);
        } catch (cleanupError) {
          console.error('[StoryEditor] Failed to clean up folder:', cleanupError);
        }
      }

      let errorMessage = error?.response?.data?.message || error.message || 'Failed to save memory';

      if (errorMessage.includes('Title must not exceed 500 characters') ||
        errorMessage.includes('Folder name must not exceed 255 characters')) {
        errorMessage = 'Memory name is too long. Please use a shorter name (maximum 255 characters).';
      }

      toast({
        title: "Upload failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
      setIsUploading(false);
      setUploadProgress(0);
      setIsPaused(false);
      setCurrentUploadIndex(0);
    }
  };

  const handlePauseUpload = () => {
    if (activeUpload && !isPaused) {
      try {
        activeUpload.abort();
        setIsPaused(true);
        toast({
          title: "Upload paused",
          description: "You can resume the upload later",
        });
      } catch (error) {
        console.error('Failed to pause upload:', error);
        toast({
          title: "Pause failed",
          description: "Could not pause the current upload",
          variant: "destructive",
        });
      }
    }
  };

  const handleResumeUpload = async () => {
    if (activeUpload && isPaused) {
      try {
        setIsPaused(false);

        const previousUploads = await activeUpload.findPreviousUploads();
        if (previousUploads.length > 0) {
          activeUpload.resumeFromPreviousUpload(previousUploads[0]);
        }
        activeUpload.start();

        toast({
          title: "Upload resumed",
          description: "Continuing upload...",
        });
      } catch (error) {
        console.error('Failed to resume upload:', error);
        setIsPaused(false);
        toast({
          title: "Resume failed",
          description: "Could not resume upload. Please try uploading again.",
          variant: "destructive",
        });
      }
    }
  };

  const inheritMetadataToFiles = async (
    folderId: string,
    fileIds: string[],
    metadata: {
      title: string;
      familyMember: string;
      eventType: string;
      tags: string[];
      eventDescription?: string;
      eventTime: string;
    },
    onProgress?: (current: number, total: number) => void
  ): Promise<{ successful: string[]; failed: Array<{ fileId: string; error: string }> }> => {
    const successful: string[] = [];
    const failed: Array<{ fileId: string; error: string }> = [];

    for (let i = 0; i < fileIds.length; i++) {
      try {
        await vaultService.updateFileMetadata(fileIds[i], metadata);
        successful.push(fileIds[i]);
        onProgress?.(i + 1, fileIds.length);
      } catch (error: any) {
        console.error(`[StoryEditor] Failed to update metadata for file ${fileIds[i]}:`, error);
        failed.push({
          fileId: fileIds[i],
          error: error?.message || 'Unknown error'
        });
      }
    }

    return { successful, failed };
  };

  const getFolderFileIds = async (folderId: string): Promise<string[]> => {
    const contentsResponse = await vaultService.getFolderContents(folderId);
    if (!contentsResponse.success) {
      throw new Error('Failed to fetch folder contents');
    }

    // Handle new API response structure: { folder, contents }
    const contentsData = contentsResponse.data;
    const files = contentsData?.contents
      ? contentsData.contents.filter(item => item.itemType === ItemType.FILE)
      : (Array.isArray(contentsData) ? contentsData.filter(item => item.itemType === ItemType.FILE) : []);

    return files.map(file => file.id);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) handleFilesUploaded(files);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (files.length > 0) handleFilesUploaded(files);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent variant="glass" className="max-w-xl sm:max-w-2xl max-h-[90vh] flex flex-col p-0 rounded-2xl border-white/20 shadow-2xl overflow-hidden [&>button]:hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/20 bg-white/30 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => currentStep > 1 ? setCurrentStep(prev => prev - 1) : null}
              className={`text-gray-500 hover:text-gray-800 transition-colors ${currentStep === 1 ? 'invisible' : ''}`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-[20px] font-semibold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Add Memory</h2>
            <span className="text-sm font-medium text-gray-500">Step {currentStep} of 4</span>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Progress (only when submitting) */}
        {isUploading && (
          <div className="px-6 py-3 border-b border-white/20 bg-primary/5">
            <div className="flex items-center gap-3">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <div className="flex-1">
                <div className="flex justify-between text-sm text-gray-700 mb-1">
                  <span className="font-medium">Uploading {formData.attachments.length} files...</span>
                  <span className="font-semibold text-primary">{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} className="h-1.5 [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-primary/90 bg-gray-200/50" />
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-8 min-h-[300px] overflow-y-auto custom-scrollbar">
          {currentStep === 1 && (
            <div className="pt-2">
              <label
                onDrop={handleFileDrop}
                onDragOver={(e) => e.preventDefault()}
                className={`block w-full border-2 border-dashed border-primary/30 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all bg-white/40 backdrop-blur-sm shadow-sm ${formData.attachments.length > 0 ? 'py-8' : 'py-16'}`}
              >
                <input type="file" multiple className="hidden" onChange={handleFileInput} />
                <div className="flex gap-4 mb-4">
                  <div className="p-3 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full shadow-sm">
                    <Camera className="w-6 h-6 text-primary" />
                  </div>
                  <div className="p-3 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full shadow-sm">
                    <Video className="w-6 h-6 text-primary" />
                  </div>
                  <div className="p-3 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full shadow-sm">
                    <Music className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <p className="text-base font-medium text-gray-700 mb-2">
                  Drop files here, or <span className="text-primary hover:underline">browse</span>
                </p>
                <p className="text-sm text-gray-500 text-center px-4">
                  Photos, videos, audio, documents • Multiple files OK • Max 50 MB each
                </p>
              </label>

              {formData.attachments.length > 0 && (
                <div className="mt-8">
                  <p className="text-gray-600 font-medium text-sm mb-3 px-1">{formData.attachments.length} file{formData.attachments.length > 1 ? 's' : ''} selected</p>
                  <div className="space-y-3">
                    {formData.attachments.map((file, i) => (
                      <div key={i} className="flex items-center justify-between bg-white/60 backdrop-blur-sm border border-white/40 shadow-sm rounded-xl p-3 hover:bg-white/80 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center flex-shrink-0">
                            <Camera className="w-5 h-5 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-gray-800 text-sm font-medium mb-1 truncate max-w-[200px] sm:max-w-[300px]">{file.name}</p>
                            <div className="flex items-center gap-2">
                              <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Camera className="w-3 h-3" /> PHOTO
                              </span>
                              <span className="text-gray-500 text-xs">{(file.size / (1024 * 1024)).toFixed(1)} MB</span>
                            </div>
                          </div>
                        </div>
                        <button onClick={() => removeAttachment(i)} className="text-gray-400 hover:text-red-500 p-2 transition-colors">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <label className="mt-4 block w-full border border-dashed border-primary/30 rounded-xl py-3 text-center text-primary font-medium text-sm cursor-pointer hover:bg-primary/5 transition-colors bg-white/40">
                    <input type="file" multiple className="hidden" onChange={handleFileInput} />
                    + Add more files
                  </label>
                </div>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-5 pt-2">
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1.5 px-1">Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                  placeholder="Give this memory a title"
                  className="w-full bg-white/60 border border-white/40 focus:border-primary rounded-xl px-4 py-3 text-gray-900 text-sm outline-none placeholder:text-gray-500 transition-colors shadow-sm focus:ring-2 focus:ring-primary/20 backdrop-blur-sm"
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1.5 px-1">
                  <label className="text-gray-700 text-sm font-medium">Description</label>
                  {/* <button className="text-primary hover:text-primary/80 flex items-center gap-1 text-xs font-medium transition-colors">
                          <Sparkles className="w-3.5 h-3.5" /> Suggest with AI
                      </button> */}
                </div>
                <textarea
                  value={formData.story}
                  onChange={e => setFormData(p => ({ ...p, story: e.target.value }))}
                  placeholder="Add a description (optional)"
                  className="w-full bg-white/60 border border-white/40 focus:border-primary rounded-xl px-4 py-3 text-gray-900 text-sm outline-none placeholder:text-gray-500 min-h-[100px] resize-none transition-colors shadow-sm focus:ring-2 focus:ring-primary/20 backdrop-blur-sm"
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-1.5 px-1">Category</label>
                <select
                  value={formData.type}
                  onChange={e => setFormData(p => ({ ...p, type: e.target.value }))}
                  className="w-full bg-white/60 border border-white/40 focus:border-primary rounded-xl px-4 py-3 text-gray-900 text-sm outline-none appearance-none transition-colors shadow-sm focus:ring-2 focus:ring-primary/20 backdrop-blur-sm"
                >
                  <option value="">Select category (optional)</option>
                  <option value="photo">Photo</option>
                  <option value="video">Video</option>
                  <option value="audio">Audio</option>
                  <option value="document">Document</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1.5 px-1">Date Taken</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={formData.date}
                      onChange={e => setFormData(p => ({ ...p, date: e.target.value }))}
                      className="w-full bg-white/60 border border-white/40 focus:border-primary rounded-xl px-4 py-3 text-gray-900 text-sm outline-none appearance-none transition-colors shadow-sm focus:ring-2 focus:ring-primary/20 backdrop-blur-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-1.5 px-1">Place</label>
                  <input
                    type="text"
                    value={place}
                    onChange={e => setPlace(e.target.value)}
                    placeholder="Where was this?"
                    className="w-full bg-white/60 border border-white/40 focus:border-primary rounded-xl px-4 py-3 text-gray-900 text-sm outline-none placeholder:text-gray-500 transition-colors shadow-sm focus:ring-2 focus:ring-primary/20 backdrop-blur-sm"
                  />
                </div>
              </div>
              <div>
                <label className="flex items-center gap-2 text-gray-700 text-sm font-medium mb-1.5 px-1">
                  <span className="text-primary text-base">🏛️</span> Link to Temple <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={templateLink}
                  onChange={e => setTemplateLink(e.target.value)}
                  placeholder="Search temples..."
                  className="w-full bg-white/60 border border-white/40 focus:border-primary rounded-xl px-4 py-3 text-gray-900 text-sm outline-none placeholder:text-gray-500 transition-colors shadow-sm focus:ring-2 focus:ring-primary/20 backdrop-blur-sm"
                />
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="pt-2">
              <p className="text-gray-700 font-medium text-[15px] mb-1">Name each file individually — or skip and they'll use the story title.</p>
              <p className="text-gray-500 text-sm mb-6">Story title: <span className="text-gray-900 font-semibold">{formData.title || 'Untitled'}</span></p>

              <div className="space-y-4">
                {formData.attachments.length === 0 && (
                  <div className="p-8 text-center border border-dashed border-gray-300 rounded-xl bg-white/50 backdrop-blur-sm">
                    <p className="text-gray-500 text-sm">No files uploaded. You can skip this step.</p>
                  </div>
                )}
                {formData.attachments.map((file, i) => (
                  <div key={i} className="flex flex-col sm:flex-row gap-4 bg-white/60 backdrop-blur-sm border border-white/40 p-4 rounded-xl shadow-sm">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center flex-shrink-0">
                      <Camera className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Camera className="w-3 h-3" /> PHOTO
                        </span>
                        <span className="text-gray-500 text-xs truncate max-w-[200px]">{file.name}</span>
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          value={customFileNames[i] !== undefined ? customFileNames[i] : (formData.title || '')}
                          onChange={(e) => setCustomFileNames(p => ({ ...p, [i]: e.target.value }))}
                          className="w-full bg-white/80 border border-white/60 focus:border-primary rounded-xl pl-4 pr-14 py-2.5 text-gray-900 text-sm outline-none transition-colors shadow-sm focus:ring-2 focus:ring-primary/20 backdrop-blur-sm"
                        />
                        <button
                          onClick={() => setCustomFileNames(p => { const newP = { ...p }; delete newP[i]; return newP; })}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 text-sm font-medium transition-colors"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="pt-2 flex flex-col h-[400px]">
              <p className="text-gray-700 font-medium text-[15px] mb-4">Tag people in this memory ({formData.taggedUsers.length} selected)</p>

              <div className="relative mb-4 flex-shrink-0">
                <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchUserQuery}
                  onChange={e => setSearchUserQuery(e.target.value)}
                  placeholder="Search people..."
                  className="w-full bg-white/60 border border-white/40 focus:border-primary rounded-xl pl-10 pr-4 py-3 text-gray-900 text-sm outline-none placeholder:text-gray-500 transition-colors shadow-sm focus:ring-2 focus:ring-primary/20 backdrop-blur-sm"
                />
              </div>

              <div className="flex-1 space-y-1.5 overflow-y-auto">
                {availableUsers.length === 0 && (
                  <div className="flex items-center justify-center p-8 text-gray-500 text-sm">
                    <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading users...
                  </div>
                )}
                {availableUsers.filter(u => !searchUserQuery || u.userName.toLowerCase().includes(searchUserQuery.toLowerCase())).map((user, i) => {
                  const isSelected = formData.taggedUsers.some(tu => tu.userId === user.userId);
                  return (
                    <label key={user.userId} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border ${isSelected ? 'bg-primary/5 border-primary/20' : 'bg-white/40 border-transparent hover:bg-white/60'} shadow-sm backdrop-blur-sm`}>
                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-primary border-primary text-white' : 'border-gray-300 bg-white'}`}>
                        {isSelected && <Check className="w-3 h-3 font-bold" />}
                      </div>
                      <input
                        type="checkbox"
                        className="hidden"
                        checked={isSelected}
                        onChange={() => {
                          if (isSelected) {
                            setFormData(p => ({ ...p, taggedUsers: p.taggedUsers.filter(tu => tu.userId !== user.userId) }));
                          } else {
                            setFormData(p => ({ ...p, taggedUsers: [...p.taggedUsers, user] }));
                          }
                        }}
                      />
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary text-white flex items-center justify-center text-xs font-semibold uppercase shadow-sm">
                        {user.userName[0]}
                      </div>
                      <span className="text-gray-900 text-sm font-medium">{user.userName}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center px-6 py-4 border-t border-white/20 bg-white/30 backdrop-blur-sm rounded-b-2xl">
          <div className="flex gap-[6px]">
            {[1, 2, 3, 4].map(step => (
              <div key={step} className={`w-2 h-2 rounded-full transition-all ${currentStep === step ? 'bg-primary w-4' : 'bg-gray-300'}`} />
            ))}
          </div>
          <div className="flex items-center gap-3">
            {currentStep === 3 && (
              <Button variant="ghost" className="text-gray-600 hover:text-gray-900 hover:bg-gray-200/50" onClick={() => setCurrentStep(4)}>Skip all</Button>
            )}
            {currentStep === 4 && (
              <Button variant="outline" className="border-secondary/30 text-secondary hover:bg-secondary/10 hover:border-secondary/50 shadow-sm h-10 px-6">Save as Draft</Button>
            )}
            <Button
              className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white shadow-md h-10 px-8 rounded-lg font-medium"
              onClick={() => {
                if (currentStep === 2 && !formData.title.trim()) {
                  toast({ title: 'Title Required', variant: 'destructive', description: "Please provide a memory title." });
                  return;
                }
                if (currentStep < 4) setCurrentStep(prev => prev + 1);
                else handleSave();
              }}
            >
              {currentStep === 4 ? (isSaving || isUploading ? 'Saving...' : 'Publish Memory') : 'Next'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StoryEditorModal;
