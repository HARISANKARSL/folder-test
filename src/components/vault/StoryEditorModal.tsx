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
  const { toast } = useToast();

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

        const metadata = {
          filename: file.name,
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent variant="glass" className="max-w-xl max-h-[90vh] flex flex-col p-0 rounded-2xl border-white/20 shadow-2xl overflow-hidden">
        <DialogHeader className="px-4 pt-3 pb-2 flex-shrink-0 border-b border-white/20 bg-white/30 backdrop-blur-sm">
          <DialogTitle className="text-base font-semibold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            {memory ? "Edit Memory" : "Add New Memory"}
          </DialogTitle>
        </DialogHeader>

        {/* Upload Progress - Always visible when uploading */}
        {isUploading && (
          <div className="px-4 pb-2 flex-shrink-0 border-b">
            <div className="border-0 bg-gradient-to-r from-primary/5 to-primary/10 p-2.5 rounded-lg shadow-sm space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-primary to-primary/90 flex items-center justify-center shadow">
                  {isPaused ? (
                    <Pause className="h-3 w-3 text-white" />
                  ) : (
                    <Loader2 className="h-3 w-3 text-white animate-spin" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-gray-900">
                    {isPaused
                      ? 'Upload Paused'
                      : `Uploading ${currentUploadIndex + 1} of ${formData.attachments.length} file${formData.attachments.length > 1 ? 's' : ''}`
                    }
                  </div>
                  <div className="text-[11px] text-gray-600">
                    {isPaused ? 'Click Resume to continue' : `${uploadProgress}% complete`}
                  </div>
                </div>
                <div className="flex gap-1">
                  {isPaused ? (
                    <Button size="sm" variant="default" onClick={handleResumeUpload} className="h-6 text-[11px] px-2">
                      <Play className="h-3 w-3 mr-0.5" /> Resume
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" onClick={handlePauseUpload} className="h-6 text-[11px] px-2 border-primary/30 text-primary hover:bg-primary/10">
                      <Pause className="h-3 w-3 mr-0.5" /> Pause
                    </Button>
                  )}
                </div>
              </div>
              <Progress
                value={uploadProgress}
                className="h-1.5 bg-gray-200/50 [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-primary/90 rounded-full"
              />
              {formData.attachments[currentUploadIndex] && (
                <div className="flex justify-between items-center text-[11px] text-gray-600">
                  <span className="truncate max-w-[250px]">
                    {formData.attachments[currentUploadIndex].name}
                  </span>
                  <span className="font-medium text-primary">{uploadProgress}%</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-4">
          <StoryEditorForm
            formData={formData}
            setFormData={setFormData}
            memory={memory}
            isUploading={isUploading}
            isPaused={isPaused}
            existingFileUrl={existingFileUrl}
            existingFiles={existingFiles}
            onRemoveExistingFile={removeExistingFile}
            newTag={newTag}
            setNewTag={setNewTag}
            onAddTag={addTag}
            onRemoveTag={removeTag}
            availableMemories={availableMemories}
            isLoadingMemories={isLoadingMemories}
            selectedPreviewIndex={selectedPreviewIndex}
            setSelectedPreviewIndex={setSelectedPreviewIndex}
            onFilesUploaded={handleFilesUploaded}
            onRemoveAttachment={removeAttachment}
            onEditFile={handleEditFile}
          />
        </div>

        {editingFileIndex !== null &&
          formData.attachments[editingFileIndex] && (
            <EnhancedFilePreviewModal
              isOpen={true}
              file={formData.attachments[editingFileIndex]}
              onClose={() => setEditingFileIndex(null)}
              onSave={handleSaveEditedFile}
            />
          )}

        <DialogFooter className="px-4 py-2 border-t flex-shrink-0 gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isUploading}
            className="flex-1 h-8 rounded-lg text-xs text-secondary border-secondary/30 hover:bg-secondary/10 hover:text-secondary hover:border-secondary/50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={
              isUploading ||
              isSaving ||
              !formData.title.trim() ||
              !formData.type ||
              !hasChanges() ||
              (newTag.trim().length > 0 && (newTag.trim().includes(' ') || newTag.trim().length > 20))
            }
            className="flex-1 h-8 rounded-lg text-xs bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                Loading... {uploadProgress}%
              </>
            ) : isSaving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                Saving...
              </>
            ) : memory ? (
              "Update Memory"
            ) : (
              "Save Memory"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default StoryEditorModal;
