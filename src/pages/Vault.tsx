import React, { useState, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PageBanner } from "@/components/ui/page-banner";
import { useToast } from "@/hooks/use-toast";
import UploadArea from "@/components/vault/UploadArea";
import MemoryCard from "@/components/vault/MemoryCard";
import StoryEditorModal from "@/components/vault/StoryEditorModal";
import ViewMemoryModal from "@/components/vault/ViewMemoryModal";
import ShareModal from "@/components/vault/ShareModal";
import ManageSharesModal from "@/components/vault/ManageSharesModal";
import StorageInfo from "@/components/vault/StorageInfo";
import FolderBreadcrumb, { BreadcrumbItem } from "@/components/vault/FolderBreadcrumb";
import FileGridItem from "@/components/vault/FileGridItem";
import ShareItemModal from "@/components/vault/ShareItemModal";
import RenameModal from "@/components/vault/RenameModal";
import CreateFolderModal from "@/components/vault/CreateFolderModal";
import { FolderPickerModal } from "@/components/vault/FolderPickerModal";
import { VaultSidebar } from "@/components/vault/VaultSidebar";
import { VaultContent } from "@/components/vault/VaultContent";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Plus,
  ImageIcon,
  FileText,
  FolderPlus,
  Folder as FolderIcon,
  Users,
  ClipboardPaste,
  Camera,
  Video,
  Mic,
  Grid,
  UserCheck,
  UserPlus,
  ChevronDown,
} from "lucide-react";
import vaultService, {
  FileType,
  VaultFile,
  ItemType,
  StorageInfo as StorageInfoType,
  TagRecord,
} from "@/api/vaultService";
import { useFileDownload } from "@/hooks/useFileDownload";
import { PermissionGate } from "@/components/common/PermissionGate";
import { FEATURES } from "@/config/permissionConfig";

interface Collection {
  id: string;
  name: string;
  coverImageUrl: string | null;
  coverImageId: string | null;
  files: VaultFile[];
  fileCount: number;
  title: string | null;
  familyMember: string | null;
  eventType: string | null;
  eventDescription: string | null;
  eventTime: string | null;
  tags: string[] | null;
  taggedUserIds?: string[]; // Array of user IDs who are tagged (new API format)
  sharedWithUserIds?: string[]; // Array of user IDs this is shared with (new API format)
  createdAt: string;
  updatedAt: string;
}

const Vault = () => {
  const { toast } = useToast();
  const { downloadFile, isDownloading } = useFileDownload();
  const location = useLocation();

  const [mainView, setMainView] = useState<'my-files' | 'shared' | 'file-types'>('file-types');
  const [activeTab, setActiveTab] = useState("all");
  const [tagFilter, setTagFilter] = useState<'all' | 'tagged-me' | 'tagged-others'>('all');
  const [sharedFilter, setSharedFilter] = useState<'none' | 'shared-with-me' | 'shared-by-me'>('none');
  const [sharedMemories, setSharedMemories] = useState<any[]>([]);
  const [isLoadingShared, setIsLoadingShared] = useState(false);

  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isManageSharesModalOpen, setIsManageSharesModalOpen] = useState(false);
  const [isShareItemModalOpen, setIsShareItemModalOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isMemoryDeleteConfirmOpen, setIsMemoryDeleteConfirmOpen] = useState(false);
  const [isFolderPickerOpen, setIsFolderPickerOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [selectedMemory, setSelectedMemory] = useState<any>(null);
  const [selectedItem, setSelectedItem] = useState<VaultFile | null>(null);
  const [itemToDelete, setItemToDelete] = useState<VaultFile | null>(null);
  const [memoryToDelete, setMemoryToDelete] = useState<{ id: string; title: string; fileCount: number } | null>(null);
  const [itemToMove, setItemToMove] = useState<VaultFile | null>(null);
  const [clipboard, setClipboard] = useState<{ item: VaultFile; operation: 'cut' | 'copy' } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    relation: "",
    year: "",
    event: "",
    tag: "",
  });

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [breadcrumbPath, setBreadcrumbPath] = useState<BreadcrumbItem[]>([]);

  const [files, setFiles] = useState<Record<string, VaultFile[]>>({
    photos: [],
    videos: [],
    audios: [],
    documents: [],
    all: [],
  });

  const [collections, setCollections] = useState<Record<string, Collection[]>>({
    photos: [],
    videos: [],
    audios: [],
    documents: [],
    all: [],
  });

  const [folderItems, setFolderItems] = useState<VaultFile[]>([]);
  const [sharedItems, setSharedItems] = useState<VaultFile[]>([]);
  const [taggedMemories, setTaggedMemories] = useState<any[]>([]);
  const [isLoadingTagged, setIsLoadingTagged] = useState(false);
  const [storageInfo, setStorageInfo] = useState<StorageInfoType | null>(null);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  // Overall stats for banner (constant, not affected by filters)
  const [totalMemoriesCount, setTotalMemoriesCount] = useState(0);
  const [totalFilesCount, setTotalFilesCount] = useState(0);
  const [totalYearsSpan, setTotalYearsSpan] = useState(0);

  const handleSearch = () => {
    setSearchQuery(searchInput);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Sync searchInput when searchQuery is cleared externally
  useEffect(() => {
    if (searchQuery === "") {
      setSearchInput("");
    }
  }, [searchQuery]);

  useEffect(() => {
    // Load overall stats on mount (only once)
    loadOverallStats();
  }, []);

  useEffect(() => {
    if (mainView === 'my-files') {
      loadFolderContents(currentFolderId);
    } else if (mainView === 'shared') {
      loadSharedFiles();
    } else {
      loadFiles(activeTab);
    }
  }, [mainView, currentFolderId, activeTab, searchQuery, filters]);

  useEffect(() => {
    const state = location.state as { selectedMemoryId?: string } | null;
    if (state?.selectedMemoryId && collections[activeTab]?.length > 0) {
      const memory = memories.find(m => m.id === state.selectedMemoryId);
      if (memory) {
        handleViewMemory(memory);
        window.history.replaceState({}, document.title);
      }
    }
  }, [location.state, collections, activeTab]);

  const loadStorageInfo = async () => {
    try {
      const response = await vaultService.getStorageInfo();
      if (response.success) {
        setStorageInfo(response.data);
      }
    } catch (error: any) {
    }
  };

  const loadOverallStats = async () => {
    try {
      // Fetch all files to calculate stats (without filters)
      const response = await vaultService.getFilesByType(FileType.ALL, {});
      if (response.success) {
        const allFolders = response.data.filter((item: any) => item.parentId === null);
        setTotalMemoriesCount(allFolders.length);

        // Count total files across all memories
        let totalFiles = 0;
        const years = new Set<number>();

        for (const folder of allFolders) {
          if ((folder as any).totalCount) {
            totalFiles += (folder as any).totalCount;
          }
          if (folder.eventTime) {
            const year = new Date(folder.eventTime).getFullYear();
            years.add(year);
          }
        }

        setTotalFilesCount(totalFiles);
        setTotalYearsSpan(years.size);
      }
    } catch {
    }
  };

  const groupFilesIntoCollections = useCallback(async (filesList: VaultFile[], tabName: string): Promise<Collection[]> => {
    const groupedByParent = filesList.reduce((acc, file) => {
      const parentId = file.parentId || 'root';
      if (!acc[parentId]) {
        acc[parentId] = [];
      }
      acc[parentId].push(file);
      return acc;
    }, {} as Record<string, VaultFile[]>);

    const collectionPromises = Object.entries(groupedByParent).map(async ([parentId, files]) => {
      let folderData: VaultFile | null = null;
      let coverImageUrl: string | null = null;

      if (parentId !== 'root') {
        try {
          const folderResponse = await vaultService.getFolderById(parentId);
          if (folderResponse.success) {
            folderData = folderResponse.data;

            if (folderData.coverImageId) {
              try {
                const coverResponse = await vaultService.getCdnDownloadUrl(folderData.coverImageId);
                if (coverResponse.success) {
                  coverImageUrl = coverResponse.data.url;
                }
              } catch {
              }
            }
          }
        } catch {
        }
      }

      if (!coverImageUrl) {
        const firstImageFile = files.find(f => f.fileType === FileType.IMAGE);
        if (firstImageFile) {
          try {
            const cdnResponse = await vaultService.getCdnDownloadUrl(firstImageFile.id);
            if (cdnResponse.success) {
              coverImageUrl = cdnResponse.data.url;
            }
          } catch {
          }
        }
      }

      const collection: Collection = {
        id: parentId,
        name: folderData?.name || files[0]?.name || 'Untitled Memory',
        coverImageUrl,
        coverImageId: folderData?.coverImageId || null,
        files,
        fileCount: files.length,
        title: folderData?.title || null,
        familyMember: folderData?.familyMember || null,
        eventType: folderData?.eventType || null,
        eventDescription: folderData?.eventDescription || null,
        eventTime: folderData?.eventTime || files[0]?.eventTime || null,
        tags: folderData?.tags || null,
        createdAt: folderData?.createdAt || files[0]?.createdAt || new Date().toISOString(),
        updatedAt: folderData?.updatedAt || files[0]?.updatedAt || new Date().toISOString(),
      };

      return collection;
    });

    const collections = await Promise.all(collectionPromises);
    return collections;
  }, []);

  const loadFolderContents = async (folderId: string | null) => {
    setIsLoadingFiles(true);
    try {
      const response = await vaultService.getFolderContents(folderId);
      if (response.success) {
        // Handle new structure: response.data has { folder, contents }
        const data = response.data;
        const items = data?.contents || [];
        setFolderItems(items);
        // Optionally, folder metadata is available at data.folder
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to load folder contents';
      toast({
        title: 'Error loading folder',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const loadSharedFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const response = await vaultService.getSharedWithMe();
      if (response.success) {
        setSharedItems(response.data);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to load shared files';
      toast({
        title: 'Error loading shared files',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const loadTaggedMemories = useCallback(async (filter: 'tagged-me' | 'tagged-others') => {
    setIsLoadingTagged(true);
    try {
      const response = filter === 'tagged-me'
        ? await vaultService.getTaggedToMe()
        : await vaultService.getTaggedByMe();

      if (response.success && Array.isArray(response.data)) {
        // Deduplicate by item ID (multiple tags on the same item should show once)
        const uniqueItemsMap = new Map<string, TagRecord>();
        for (const tag of response.data) {
          if (tag.item && !tag.item.trashed) {
            uniqueItemsMap.set(tag.itemId, tag);
          }
        }

        const mapped = Array.from(uniqueItemsMap.values()).map((tag) => {
          const item = tag.item;
          return {
            id: item.id,
            name: item.name,
            title: item.title || item.name || tag.itemTitle,
            thumbnail: '/placeholder.svg',
            type: item.fileType?.toLowerCase() || 'memory',
            relation: item.familyMember || '',
            year: item.eventTime
              ? new Date(item.eventTime).getFullYear().toString()
              : new Date(item.createdAt).getFullYear().toString(),
            event: item.eventType || '',
            tags: item.tags || [],
            story: item.eventDescription || '',
            s3Url: undefined,
            sizeBytes: item.sizeBytes || 0,
            mimeType: item.mimeType || '',
            createdAt: item.createdAt,
            eventTime: item.eventTime,
            date: item.eventTime ? new Date(item.eventTime).toISOString().split('T')[0] : '',
            fileCount: item.totalCount || 0,
            files: [],
            coverImageId: item.coverImageIdOne,
          };
        });

        setTaggedMemories(mapped);
      } else {
        setTaggedMemories([]);
      }
    } catch {
      setTaggedMemories([]);
    } finally {
      setIsLoadingTagged(false);
    }
  }, []);

  // Fetch tagged memories when tag filter changes
  useEffect(() => {
    if (tagFilter === 'tagged-me' || tagFilter === 'tagged-others') {
      loadTaggedMemories(tagFilter);
    } else {
      setTaggedMemories([]);
    }
  }, [tagFilter, loadTaggedMemories]);

  // Helper to convert VaultFile to memory format
  const convertVaultFileToMemory = useCallback((item: VaultFile) => {
    return {
      id: item.id,
      name: item.name,
      title: item.title || item.name,
      thumbnail: '/placeholder.svg',
      type: item.fileType?.toLowerCase() || 'memory',
      relation: item.familyMember || '',
      year: item.eventTime
        ? new Date(item.eventTime).getFullYear().toString()
        : new Date(item.createdAt).getFullYear().toString(),
      event: item.eventType || '',
      tags: item.tags || [],
      taggedUsers: item.taggedUsers,
      taggedUserIds: item.taggedUserIds, // Include new API format
      sharedWithUserIds: item.sharedWithUserIds, // Include new API format
      story: item.eventDescription || '',
      s3Url: undefined,
      sizeBytes: item.sizeBytes || 0,
      mimeType: item.mimeType || '',
      createdAt: item.createdAt,
      eventTime: item.eventTime,
      date: item.eventTime ? new Date(item.eventTime).toISOString().split('T')[0] : '',
      fileCount: (item as any).totalCount || 0,
      files: [],
      coverImageId: (item as any).coverImageIdOne,
    };
  }, []);

  // Load shared memories based on filter
  const loadSharedMemories = useCallback(async (filter: 'shared-with-me' | 'shared-by-me') => {
    setIsLoadingShared(true);
    try {
      // Use ShareRecord APIs to get full share info
      const response = filter === 'shared-with-me'
        ? await vaultService.getShareRecordsWithMe()
        : await vaultService.getShareRecordsByMe();

      if (response.success && Array.isArray(response.data)) {
        // Handle ShareRecord[] responses with item property
        const uniqueItemsMap = new Map<string, any>();
        for (const record of response.data as any[]) {
          const item = record.item || record;
          const itemId = record.itemId || item.id;
          if (item && !item.trashed && itemId) {
            // Store the record, keeping the latest share info for duplicate items
            const existing = uniqueItemsMap.get(itemId);
            if (!existing || new Date(record.createdAt) > new Date(existing._shareRecord?.createdAt)) {
              uniqueItemsMap.set(itemId, { ...item, _shareRecord: record });
            }
          }
        }

        const memories = Array.from(uniqueItemsMap.values())
          .map(item => {
            const shareRecord = item._shareRecord;
            const memory = convertVaultFileToMemory(item);
            // Attach share info for "with me" view
            if (filter === 'shared-with-me' && shareRecord) {
              return {
                ...memory,
                sharedByUserId: shareRecord.sharedByUserId,
                sharedByUserName: shareRecord.sharedByUserId?.slice(0, 8) + '...', // Truncated for display
                expiresAt: shareRecord.expiresAt,
                unlimited: shareRecord.unlimited,
                expired: shareRecord.expired,
              };
            }
            return memory;
          });
        setSharedMemories(memories);
      } else {
        setSharedMemories([]);
      }
    } catch {
      toast({
        title: "Error",
        description: "Failed to load shared memories",
        variant: "destructive"
      });
      setSharedMemories([]);
    } finally {
      setIsLoadingShared(false);
    }
  }, [toast, convertVaultFileToMemory]);

  // Fetch shared memories when shared filter changes
  useEffect(() => {
    if (sharedFilter !== 'none') {
      loadSharedMemories(sharedFilter);
      setTagFilter('all'); // Reset tag filter when viewing shared
    } else {
      setSharedMemories([]);
    }
  }, [sharedFilter, loadSharedMemories]);

  const loadFiles = useCallback(async (tabName: string) => {
    setIsLoadingFiles(true);
    try {
      const fileType = vaultService.mapTabToFileType(tabName);
      const params = {
        q: searchQuery || undefined,
        familyMember: filters.relation || undefined,
        year: filters.year || undefined,
        eventType: filters.event || undefined,
        tag: filters.tag || undefined,
      };
      const response = await vaultService.getFilesByType(fileType, params);

      if (response.success) {
        setFiles(prev => ({
          ...prev,
          [tabName]: response.data
        }));

        // For "ALL" tab, API returns folders directly - convert them to collections
        if (tabName === 'all') {
          // Fetch folders with totalCount from the dedicated endpoint
          let folderCountMap: Record<string, number> = {};
          try {
            const foldersWithCovers = await vaultService.getFoldersWithCovers();
            if (foldersWithCovers.success && foldersWithCovers.data) {
              folderCountMap = foldersWithCovers.data.reduce((acc: Record<string, number>, folder: any) => {
                acc[folder.id] = folder.totalCount || 0;
                return acc;
              }, {});
            }
          } catch {
          }

          const foldersAsCollections: Collection[] = response.data
            .filter((item: any) => item.parentId === null) // Only show root-level folders
            .map((folder: any) => ({
              id: folder.id,
              name: folder.name || folder.title || 'Untitled',
              title: folder.title || folder.name,
              coverImageUrl: null, // Will show default icon
              coverImageId: folder.coverImageIdOne,
              files: [], // Files will be loaded when folder is clicked
              fileCount: folderCountMap[folder.id] || parseInt(String((folder as any).totalCount || (folder as any).fileCount || 0), 10) || 0,
              eventDescription: folder.eventDescription,
              eventTime: folder.eventTime,
              familyMember: folder.familyMember,
              eventType: folder.eventType,
              tags: folder.tags || [],
              createdAt: folder.createdAt,
              updatedAt: folder.updatedAt || folder.createdAt,
            }));

          setCollections(prev => ({
            ...prev,
            [tabName]: foldersAsCollections
          }));
        } else {
          // For other tabs, use existing grouping logic
          const collectionsList = await groupFilesIntoCollections(response.data, tabName);
          setCollections(prev => ({
            ...prev,
            [tabName]: collectionsList
          }));
        }
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to load files. Please try again.';
      toast({
        title: "Error loading files",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsLoadingFiles(false);
    }
  }, [toast, groupFilesIntoCollections, searchQuery, filters]);

  const handleNavigateToFolder = (folderId: string | null) => {
    setCurrentFolderId(folderId);

    if (folderId === null) {
      setBreadcrumbPath([]);
    } else {
      const folderIndex = breadcrumbPath.findIndex(item => item.id === folderId);
      if (folderIndex >= 0) {
        setBreadcrumbPath(breadcrumbPath.slice(0, folderIndex + 1));
      }
    }
  };

  const handleOpenItem = async (item: VaultFile) => {
    if (item.itemType === ItemType.FOLDER) {
      setCurrentFolderId(item.id);
      setBreadcrumbPath([...breadcrumbPath, { id: item.id, name: item.name }]);
    } else {
      try {
        const response = await vaultService.getCdnDownloadUrl(item.id);
        if (response.success && response.data.url) {
          const memory = convertToMemory(item);
          memory.s3Url = response.data.url;
          memory.thumbnail = response.data.url;
          setSelectedMemory(memory);
          setIsViewModalOpen(true);
        }
      } catch (error: any) {
        toast({
          title: 'Error opening file',
          description: error.message || 'Failed to get file URL',
          variant: 'destructive',
        });
      }
    }
  };

  const handleCreateFolder = async (name: string) => {
    try {
      const response = await vaultService.createFolder({
        name,
        parentId: currentFolderId ?? null,
      });
      if (response.success) {
        toast({
          title: 'Folder created',
          description: `"${name}" has been created`,
        });
        setIsCreateFolderModalOpen(false);
        loadFolderContents(currentFolderId);
      } else {
        const errorMessage = response.message || 'Failed to create folder';
        toast({
          title: 'Error creating folder',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to create folder';
      toast({
        title: 'Error creating folder',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleRename = async (newName: string) => {
    if (!selectedItem) return;

    try {
      const response = await vaultService.renameItem(selectedItem.id, newName, selectedItem.itemType);
      if (response.success) {
        toast({
          title: 'Renamed successfully',
          description: `Renamed to "${newName}"`,
        });
        setIsRenameModalOpen(false);
        setSelectedItem(null);

        if (mainView === 'my-files') {
          loadFolderContents(currentFolderId);
        } else if (mainView === 'shared') {
          loadSharedFiles();
        } else {
          loadFiles(activeTab);
        }
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to rename item';
      toast({
        title: 'Error renaming',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleDeleteItem = (item: VaultFile) => {
    setItemToDelete(item);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDeleteItem = async () => {
    if (!itemToDelete) return;

    try {
      const response = await vaultService.moveToTrash(itemToDelete.id, itemToDelete.itemType);
      if (response.success) {
        toast({
          title: 'Moved to trash',
          description: `"${itemToDelete.name}" has been moved to trash`,
        });

        if (mainView === 'my-files') {
          loadFolderContents(currentFolderId);
        } else if (mainView === 'shared') {
          loadSharedFiles();
        } else {
          loadFiles(activeTab);
        }
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to delete item';
      toast({
        title: 'Error deleting',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsDeleteConfirmOpen(false);
      setItemToDelete(null);
    }
  };

  const handleDownloadItem = async (item: VaultFile) => {
    try {
      const response = await vaultService.getCdnDownloadUrl(item.id);
      if (response.success && response.data.url) {
        await downloadFile(response.data.url, item.name);
        toast({
          title: 'Download complete',
          description: `Downloaded "${item.name}"`,
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error downloading file',
        description: error.message || 'Failed to download file',
        variant: 'destructive',
      });
    }
  };

  const handleMoveItem = async (item: VaultFile, targetFolderId: string | null, copy: boolean) => {
    try {
      if (copy) {
        toast({
          title: 'Copy not yet supported',
          description: 'Copy functionality will be implemented soon. Use move instead.',
          variant: 'destructive',
        });
        return;
      } else {
        const response = await vaultService.moveItem(item.id, targetFolderId, item.itemType);
        if (response.success) {
          toast({
            title: 'Moved successfully',
            description: `"${item.name}" has been moved`,
          });

          if (mainView === 'my-files') {
            loadFolderContents(currentFolderId);
          } else if (mainView === 'shared') {
            loadSharedFiles();
          } else {
            loadFiles(activeTab);
          }
        }
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error.message || `Failed to ${copy ? 'copy' : 'move'} item`;
      toast({
        title: copy ? 'Error copying' : 'Error moving',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleCopyItem = (item: VaultFile) => {
    toast({
      title: 'Copy not available',
      description: 'The vault API does not provide a copy endpoint. Use "Cut" to move the item instead, or download and re-upload to duplicate.',
      variant: 'default',
    });
  };

  const handleMoveToFolderItem = (item: VaultFile) => {
    setItemToMove(item);
    setIsFolderPickerOpen(true);
  };

  const handleFolderPickerSelect = async (targetFolderId: string | null) => {
    if (!itemToMove) return;

    try {
      await vaultService.moveItem(itemToMove.id, targetFolderId, itemToMove.itemType);

      toast({
        title: 'Success',
        description: `${itemToMove.itemType === ItemType.FOLDER ? 'Folder' : 'File'} moved successfully`,
      });

      if (mainView === 'my-files' || mainView === 'shared') {
        loadFolderContents(currentFolderId);
      } else {
        loadFiles(activeTab);
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to move item',
        variant: 'destructive',
      });
    } finally {
      setItemToMove(null);
      setIsFolderPickerOpen(false);
    }
  };

  const handleCutItem = (item: VaultFile) => {
    setClipboard({ item, operation: 'cut' });
    toast({
      title: 'Item cut',
      description: `${item.name} is ready to paste`,
    });
  };

  const handlePasteItem = async () => {
    if (!clipboard) return;

    try {
      await vaultService.moveItem(clipboard.item.id, currentFolderId, clipboard.item.itemType);

      toast({
        title: 'Success',
        description: `${clipboard.item.name} pasted successfully`,
      });

      setClipboard(null);

      if (mainView === 'my-files' || mainView === 'shared') {
        loadFolderContents(currentFolderId);
      } else {
        loadFiles(activeTab);
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to paste item',
        variant: 'destructive',
      });
    }
  };

  const getFileTypeFromMime = (mimeType: string): string => {
    if (mimeType.startsWith('image/')) return 'photo';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    return 'document';
  };

  const handleFilesSelected = (files: File[]) => {
    if (files.length === 0) return;

    const firstFile = files[0];
    const detectedType = getFileTypeFromMime(firstFile.type);

    setSelectedMemory({
      type: detectedType,
      attachments: files,
      title: '',
      story: '',
      relation: '',
      date: new Date().toISOString().split('T')[0],
      event: '',
      tags: [],
    });

    setIsStoryModalOpen(true);
  };

  const convertCollectionToMemory = (collection: Collection) => {
    // For ALL tab folders, files array is empty, so use 'memory' type
    const type = collection.files.length === 0
      ? 'memory'
      : (collection.files[0]?.fileType?.toLowerCase() || 'photo');

    return {
      id: collection.id,
      title: collection.title || collection.name,
      thumbnail: collection.coverImageUrl || "/placeholder.svg",
      type,
      relation: collection.familyMember || "",
      year: collection.eventTime
        ? new Date(collection.eventTime).getFullYear().toString()
        : new Date(collection.createdAt).getFullYear().toString(),
      event: collection.eventType || "",
      tags: Array.isArray(collection.tags) ? collection.tags : [],
      taggedUsers: (collection as any).taggedUsers,
      taggedUserIds: (collection as any).taggedUserIds, // Include new API format
      sharedWithUserIds: (collection as any).sharedWithUserIds, // Include new API format
      story: collection.eventDescription || "",
      s3Url: collection.coverImageUrl || undefined,
      sizeBytes: collection.files.reduce((sum, f) => sum + (f.sizeBytes || 0), 0),
      mimeType: collection.files[0]?.mimeType,
      createdAt: collection.createdAt,
      eventTime: collection.eventTime,
      date: collection.eventTime ? new Date(collection.eventTime).toISOString().split('T')[0] : '',
      fileCount: collection.fileCount,
      files: collection.files,
    };
  };

  const convertToMemory = (file: VaultFile) => {
    let parsedDescription = file.eventDescription || "";
    let parsedTitle = file.title || file.name;
    let parsedRelation = file.familyMember || "";
    let parsedEvent = file.eventType || "";
    let parsedTags = file.tags || [];

    if (parsedDescription.startsWith('{') && parsedDescription.includes('"story"')) {
      try {
        const parsed = JSON.parse(parsedDescription);
        parsedDescription = parsed.story || "";
        parsedTitle = parsed.title || parsedTitle;
        parsedRelation = parsed.familyMember || parsedRelation;
        parsedEvent = parsed.eventType || parsedEvent;
        parsedTags = parsed.tags || parsedTags;
      } catch (e) {
      }
    }

    return {
      id: file.id,
      title: parsedTitle,
      thumbnail: file.s3Url || "/placeholder.svg",
      type: file.fileType.toLowerCase(),
      relation: parsedRelation,
      year: file.eventTime ? new Date(file.eventTime).getFullYear().toString() : new Date(file.createdAt).getFullYear().toString(),
      event: parsedEvent || "",
      tags: Array.isArray(parsedTags) ? parsedTags : [],
      story: parsedDescription,
      s3Url: file.s3Url,
      sizeBytes: file.sizeBytes,
      mimeType: file.mimeType,
      createdAt: file.createdAt,
    };
  };

  const handleViewMemory = async (memory: any) => {
    if (!memory || !memory.id) {
      toast({
        title: 'Invalid memory',
        description: 'Cannot view memory without ID',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsLoadingFiles(true);

      const response = await vaultService.getFolderContents(memory.id);

      if (response.success) {
        // Handle new structure: response.data has { folder, contents }
        const data = response.data;
        const contents = data?.contents || [];
        const folderMetadata = data?.folder;

        const files = contents.filter((item: VaultFile) => item.itemType === 'FILE');

        const filesWithUrls = await Promise.all(
          files.map(async (file: VaultFile) => {
            try {
              const urlResponse = await vaultService.getCdnDownloadUrl(file.id);
              return {
                ...file,
                s3Url: urlResponse.success ? urlResponse.data.url : undefined,
              };
            } catch {
              return file;
            }
          })
        );

        const currentFileType = vaultService.mapTabToFileType(activeTab);
        const sortedFiles = [...filesWithUrls].sort((a, b) => {
          const aMatches = a.fileType === currentFileType;
          const bMatches = b.fileType === currentFileType;

          if (aMatches && !bMatches) return -1;
          if (!aMatches && bMatches) return 1;
          return 0;
        });

        const memoryWithFiles = {
          ...memory,
          files: sortedFiles,
          fileCount: sortedFiles.length,
          s3Url: sortedFiles[0]?.s3Url || memory.s3Url,
          // Include taggedUserIds from folder metadata if available
          taggedUserIds: folderMetadata?.taggedUserIds || memory.taggedUserIds,
          sharedWithUserIds: folderMetadata?.sharedWithUserIds || memory.sharedWithUserIds,
        };

        setSelectedMemory(memoryWithFiles);
        setIsViewModalOpen(true);
      } else {
        toast({
          title: 'Error loading files',
          description: 'Failed to load memory files from folder',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error loading memory',
        description: error.message || 'Failed to fetch folder contents',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleEditMemory = async (memory: any) => {
    try {
      const response = await vaultService.getFolderContents(memory.id);

      if (response.success) {
        // Handle new structure: response.data has { folder, contents }
        const data = response.data;
        const contents = data?.contents || [];
        const folderMetadata = data?.folder;

        const files = contents.filter((item: VaultFile) => item.itemType === 'FILE');

        const filesWithUrls = await Promise.all(
          files.map(async (file: VaultFile) => {
            try {
              const urlResponse = await vaultService.getCdnDownloadUrl(file.id);
              return {
                ...file,
                s3Url: urlResponse.success ? urlResponse.data.url : undefined,
              };
            } catch {
              return file;
            }
          })
        );

        setSelectedMemory({
          ...memory,
          files: filesWithUrls,
          fileCount: filesWithUrls.length,
          // Include taggedUserIds from folder metadata if available
          taggedUserIds: folderMetadata?.taggedUserIds || memory.taggedUserIds,
          sharedWithUserIds: folderMetadata?.sharedWithUserIds || memory.sharedWithUserIds,
        });
        setIsStoryModalOpen(true);
      }
    } catch (error: any) {
      toast({
        title: 'Error loading memory',
        description: error.message || 'Failed to load memory files',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteMemory = (memoryId: string, memoryTitle: string, fileCount: number) => {
    setMemoryToDelete({ id: memoryId, title: memoryTitle, fileCount });
    setIsMemoryDeleteConfirmOpen(true);
  };

  const confirmDeleteMemory = async () => {
    if (!memoryToDelete) return;

    try {
      await vaultService.moveFolderToTrash(memoryToDelete.id);

      toast({
        title: "Moved to trash",
        description: "Memory and all its files have been moved to trash",
      });

      if (mainView === 'file-types') {
        loadFiles(activeTab);
      }
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error.message || 'Failed to delete memory';
      toast({
        title: "Delete failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsMemoryDeleteConfirmOpen(false);
      setMemoryToDelete(null);
    }
  };

  const handleShareMemory = (memory: any) => {
    setSelectedMemory(memory);
    setIsShareModalOpen(true);
  };

  const handleManageShares = (memory: any) => {
    setSelectedMemory(memory);
    setIsManageSharesModalOpen(true);
  };

  const getCurrentItems = () => {
    if (mainView === 'my-files') {
      return folderItems;
    } else if (mainView === 'shared') {
      return sharedItems;
    } else {
      return files[activeTab] || [];
    }
  };

  const currentItems = getCurrentItems();
  const currentTabFiles = files[activeTab] || [];
  const currentTabCollections = collections[activeTab] || [];
  const memories = currentTabCollections.map(convertCollectionToMemory);
  // When a tag filter is active, show API-fetched tagged memories; otherwise show all
  // Priority: sharedFilter > tagFilter > all memories
  const filteredMemories =
    sharedFilter !== 'none' ? sharedMemories :
    tagFilter !== 'all' ? taggedMemories :
    memories;
  const filteredItems = currentItems.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const MemoryCardSkeleton = () => (
    <Card className="overflow-hidden">
      <Skeleton className="h-48 w-full" />
      <CardContent className="p-4 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-16" />
        </div>
      </CardContent>
    </Card>
  );

  const FileGridSkeleton = () => (
    <Card className="overflow-hidden">
      <CardContent className="p-4 space-y-3">
        <Skeleton className="h-12 w-12 rounded-lg" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      <PageBanner
        heading="Preserve My Family"
        caption="Save your memories, rituals and records for future generations"
        stats={[
          { value: totalMemoriesCount, label: 'Memories' },
        ]}
      />

      <div className="container mx-auto px-4 py-2">
        <div className="bg-neutral-50 p-3 lg:p-4 rounded-lg">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block lg:w-72 flex-shrink-0">
              <VaultSidebar
                onFilesSelected={handleFilesSelected}
                onAddStory={() => setIsStoryModalOpen(true)}
                onUploadPhoto={() => {
                  setActiveTab('photos');
                  setIsStoryModalOpen(true);
                }}
                onUploadVideo={() => {
                  setActiveTab('videos');
                  setIsStoryModalOpen(true);
                }}
                onUploadDocument={() => {
                  setActiveTab('documents');
                  setIsStoryModalOpen(true);
                }}
                onUploadAudio={() => {
                  setActiveTab('audios');
                  setIsStoryModalOpen(true);
                }}
                tagFilter={tagFilter}
                onTagFilterChange={setTagFilter}
                sharedFilter={sharedFilter}
                onSharedFilterChange={setSharedFilter}
                memoriesCount={filteredMemories.length}
              />
            </aside>

            {/* Mobile Sidebar Sheet */}
            <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
              <SheetContent side="left" className="w-80 p-4 overflow-y-auto">
                <VaultSidebar
                  onFilesSelected={(files) => {
                    handleFilesSelected(files);
                    setIsSidebarOpen(false);
                  }}
                  onAddStory={() => {
                    setIsStoryModalOpen(true);
                    setIsSidebarOpen(false);
                  }}
                  onUploadPhoto={() => {
                    setActiveTab('photos');
                    setIsStoryModalOpen(true);
                    setIsSidebarOpen(false);
                  }}
                  onUploadVideo={() => {
                    setActiveTab('videos');
                    setIsStoryModalOpen(true);
                    setIsSidebarOpen(false);
                  }}
                  onUploadDocument={() => {
                    setActiveTab('documents');
                    setIsStoryModalOpen(true);
                    setIsSidebarOpen(false);
                  }}
                  onUploadAudio={() => {
                    setActiveTab('audios');
                    setIsStoryModalOpen(true);
                    setIsSidebarOpen(false);
                  }}
                  tagFilter={tagFilter}
                  onTagFilterChange={(filter) => {
                    setTagFilter(filter);
                    setIsSidebarOpen(false);
                  }}
                  sharedFilter={sharedFilter}
                  onSharedFilterChange={(filter) => {
                    setSharedFilter(filter);
                    setIsSidebarOpen(false);
                  }}
                  memoriesCount={filteredMemories.length}
                />
              </SheetContent>
            </Sheet>

            {/* Main Content */}
            <div className="flex-1 min-w-0 flex flex-col gap-4">
              {storageInfo && (
                <StorageInfo
                  totalBytes={storageInfo.totalBytes}
                  usedBytes={storageInfo.usedBytes}
                />
              )}

              {/* Mobile filter dropdown - single selector for all filter options */}
              <div className="lg:hidden">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="w-full flex items-center justify-between gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 shadow-sm hover:border-gray-300 transition-colors">
                      <div className="flex items-center gap-2">
                        {sharedFilter === 'shared-with-me' ? (
                          <>
                            <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                              <Users className="w-3.5 h-3.5 text-purple-600" />
                            </div>
                            <span>Shared with Me</span>
                          </>
                        ) : sharedFilter === 'shared-by-me' ? (
                          <>
                            <div className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center">
                              <Users className="w-3.5 h-3.5 text-violet-600" />
                            </div>
                            <span>Shared by Me</span>
                          </>
                        ) : tagFilter === 'tagged-me' ? (
                          <>
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
                              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                            </div>
                            <span>I'm Tagged In</span>
                          </>
                        ) : tagFilter === 'tagged-others' ? (
                          <>
                            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">
                              <UserPlus className="w-3.5 h-3.5 text-indigo-600" />
                            </div>
                            <span>My Tags</span>
                          </>
                        ) : (
                          <>
                            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                              <Grid className="w-3.5 h-3.5 text-primary" />
                            </div>
                            <span>All Memories</span>
                          </>
                        )}
                      </div>
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="center" className="w-56 bg-white border border-gray-200 rounded-xl p-1.5 shadow-lg">
                    <DropdownMenuItem
                      onClick={() => { setTagFilter('all'); setSharedFilter('none'); }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer ${
                        tagFilter === 'all' && sharedFilter === 'none' ? 'bg-primary/10 text-primary' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                        tagFilter === 'all' && sharedFilter === 'none' ? 'bg-primary/20' : 'bg-gray-100'
                      }`}>
                        <Grid className={`w-4 h-4 ${tagFilter === 'all' && sharedFilter === 'none' ? 'text-primary' : 'text-gray-500'}`} />
                      </div>
                      <span className="font-medium">All Memories</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => { setTagFilter('tagged-me'); setSharedFilter('none'); }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer ${
                        tagFilter === 'tagged-me' ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                        tagFilter === 'tagged-me' ? 'bg-blue-100' : 'bg-blue-50'
                      }`}>
                        <UserCheck className={`w-4 h-4 ${tagFilter === 'tagged-me' ? 'text-blue-600' : 'text-blue-500'}`} />
                      </div>
                      <span className="font-medium">I'm Tagged In</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => { setTagFilter('tagged-others'); setSharedFilter('none'); }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer ${
                        tagFilter === 'tagged-others' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                        tagFilter === 'tagged-others' ? 'bg-indigo-100' : 'bg-indigo-50'
                      }`}>
                        <UserPlus className={`w-4 h-4 ${tagFilter === 'tagged-others' ? 'text-indigo-600' : 'text-indigo-500'}`} />
                      </div>
                      <span className="font-medium">My Tags</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => { setSharedFilter('shared-with-me'); setTagFilter('all'); }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer ${
                        sharedFilter === 'shared-with-me' ? 'bg-purple-50 text-purple-700' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                        sharedFilter === 'shared-with-me' ? 'bg-purple-100' : 'bg-purple-50'
                      }`}>
                        <Users className={`w-4 h-4 ${sharedFilter === 'shared-with-me' ? 'text-purple-600' : 'text-purple-500'}`} />
                      </div>
                      <span className="font-medium">Shared with Me</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => { setSharedFilter('shared-by-me'); setTagFilter('all'); }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer ${
                        sharedFilter === 'shared-by-me' ? 'bg-violet-50 text-violet-700' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                        sharedFilter === 'shared-by-me' ? 'bg-violet-100' : 'bg-violet-50'
                      }`}>
                        <Users className={`w-4 h-4 ${sharedFilter === 'shared-by-me' ? 'text-violet-600' : 'text-violet-500'}`} />
                      </div>
                      <span className="font-medium">Shared by Me</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <VaultContent
                filteredMemories={filteredMemories}
                isLoadingFiles={isLoadingFiles}
                isLoadingTagged={isLoadingTagged || isLoadingShared}
                tagFilter={tagFilter}
                sharedFilter={sharedFilter}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                viewMode={viewMode}
                setViewMode={setViewMode}
                searchInput={searchInput}
                setSearchInput={setSearchInput}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                handleSearch={handleSearch}
                handleSearchKeyDown={handleSearchKeyDown}
                showFilters={showFilters}
                setShowFilters={setShowFilters}
                filters={filters}
                setFilters={setFilters}
                onOpenStoryModal={() => setIsStoryModalOpen(true)}
                onViewMemory={handleViewMemory}
                onEditMemory={handleEditMemory}
                onDeleteMemory={handleDeleteMemory}
                onShareMemory={handleShareMemory}
                onManageShares={handleManageShares}
              />

      <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="create">
        <Button
          className="lg:hidden fixed bottom-6 right-6 rounded-full w-14 h-14 shadow-lg bg-accent hover:bg-accent/90 z-50"
          onClick={() => setIsStoryModalOpen(true)}
          title="Add new memory"
          aria-label="Add new memory"
        >
          <Plus className="h-6 w-6" />
        </Button>
      </PermissionGate>

      <div className="hidden">
        <div className="mb-6">
          <Tabs value={mainView} onValueChange={(v) => setMainView(v as any)}>
            <TabsContent value="my-files" className="space-y-4">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex gap-2">
                  <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="create">
                    <Button
                      onClick={() => setIsCreateFolderModalOpen(true)}
                      variant="outline"
                    >
                      <FolderPlus className="h-4 w-4 mr-2" />
                      New Folder
                    </Button>
                  </PermissionGate>
                  {clipboard && (
                    <Button
                      onClick={handlePasteItem}
                      variant="default"
                      className="bg-teal-600 hover:bg-teal-700"
                    >
                      <ClipboardPaste className="h-4 w-4 mr-2" />
                      Paste {clipboard.item.name}
                    </Button>
                  )}
                </div>

                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                  <Input
                    placeholder="Search files..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    onBlur={handleSearch}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={handleSearch}
                  size="default"
                  className="h-10 px-4 bg-accent hover:bg-accent/90 text-white"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>

              {breadcrumbPath.length > 0 && (
                <FolderBreadcrumb
                  path={breadcrumbPath}
                  onNavigate={handleNavigateToFolder}
                />
              )}

              {isLoadingFiles ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <FileGridSkeleton key={index} />
                  ))}
                </div>
              ) : filteredItems.length === 0 ? (
                <Card className="p-12 text-center">
                  <CardContent className="space-y-4">
                    <div className="w-24 h-24 mx-auto bg-muted rounded-full flex items-center justify-center">
                      <FolderIcon className="h-12 w-12 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2">
                        {searchQuery ? 'No files found' : 'This folder is empty'}
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        {searchQuery
                          ? 'Try a different search term'
                          : 'Start by creating a folder or uploading files'}
                      </p>
                      {!searchQuery && (
                        <div className="flex gap-2 justify-center">
                          <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="create">
                            <Button variant="outline" onClick={() => setIsCreateFolderModalOpen(true)}>
                              <FolderPlus className="h-4 w-4 mr-2" />
                              New Folder
                            </Button>
                          </PermissionGate>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {filteredItems.map((item) => (
                    <FileGridItem
                      key={item.id}
                      item={item}
                      onOpen={handleOpenItem}
                      onRename={(item) => {
                        setSelectedItem(item);
                        setIsRenameModalOpen(true);
                      }}
                      onDelete={handleDeleteItem}
                      onShare={(item) => {
                        setSelectedItem(item);
                        setIsShareItemModalOpen(true);
                      }}
                      onDownload={handleDownloadItem}
                      onMove={handleMoveItem}
                      onCopy={handleCopyItem}
                      onCut={handleCutItem}
                      onMoveToFolder={handleMoveToFolderItem}
                      isCut={clipboard?.item.id === item.id}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="shared" className="space-y-4">
              <div className="flex gap-2 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                  <Input
                    placeholder="Search shared files..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    onBlur={handleSearch}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={handleSearch}
                  size="default"
                  className="h-10 px-4 bg-accent hover:bg-accent/90 text-white"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>

              {isLoadingFiles ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <FileGridSkeleton key={index} />
                  ))}
                </div>
              ) : filteredItems.length === 0 ? (
                <Card className="p-12 text-center">
                  <CardContent className="space-y-4">
                    <div className="w-24 h-24 mx-auto bg-muted rounded-full flex items-center justify-center">
                      <Users className="h-12 w-12 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2">No shared files</h3>
                      <p className="text-muted-foreground">
                        Files shared with you will appear here
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {filteredItems.map((item) => (
                    <FileGridItem
                      key={item.id}
                      item={item}
                      onOpen={handleOpenItem}
                      onRename={(item) => {
                        setSelectedItem(item);
                        setIsRenameModalOpen(true);
                      }}
                      onDelete={handleDeleteItem}
                      onShare={(item) => {
                        setSelectedItem(item);
                        setIsShareItemModalOpen(true);
                      }}
                      onDownload={handleDownloadItem}
                      onMove={handleMoveItem}
                      onCopy={handleCopyItem}
                      onCut={handleCutItem}
                      onMoveToFolder={handleMoveToFolderItem}
                      isCut={clipboard?.item.id === item.id}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="file-types">
              <div className="mb-8">
                <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="create">
                  <UploadArea
                    onFilesSelected={handleFilesSelected}
                  />
                </PermissionGate>
              </div>

              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="create">
                  <Button
                    onClick={() => setIsStoryModalOpen(true)}
                    className="flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add Story
                  </Button>
                </PermissionGate>

                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
                  <Input
                    placeholder="Search memories..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    onBlur={handleSearch}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={handleSearch}
                  size="default"
                  className="h-10 px-4 bg-accent hover:bg-accent/90 text-white"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>

              <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="photos">Photos</TabsTrigger>
                  <TabsTrigger value="videos">Videos</TabsTrigger>
                  <TabsTrigger value="audios">Audios</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                </TabsList>

                {["photos", "videos", "audios", "documents"].map(
                  (tab) => (
                    <TabsContent key={tab} value={tab}>
                      {isLoadingFiles ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                          {Array.from({ length: 8 }).map((_, index) => (
                            <MemoryCardSkeleton key={index} />
                          ))}
                        </div>
                      ) : filteredMemories.length === 0 ? (
                        <Card className="p-6 md:p-12 text-center">
                          <CardContent className="space-y-4 flex flex-col items-center">
                            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center">
                              {(tab === "photos" || tab === "videos") && (
                                <ImageIcon className="h-12 w-12 text-muted-foreground" />
                              )}
                              {(tab === "documents" || tab === "audios") && (
                                <FileText className="h-12 w-12 text-muted-foreground" />
                              )}
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold mb-2">
                                No memories yet
                              </h3>
                              <p className="text-muted-foreground mb-4">
                                Start building your family vault by uploading your memories.
                              </p>
                            </div>
                            <Button
                              onClick={() => setIsStoryModalOpen(true)}
                              variant="outline"
                            >
                              <Plus className="h-4 w-4 mr-2" />
                              Add Memories
                            </Button>
                          </CardContent>
                        </Card>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                          {filteredMemories.map((memory) => (
                            <MemoryCard
                              key={memory.id}
                              memory={memory}
                              onView={() => handleViewMemory(memory)}
                              onEdit={() => handleEditMemory(memory)}
                              onDelete={() => handleDeleteMemory(memory.id, memory.title, memory.fileCount || memory.files?.length || 0)}
                              onShare={() => handleShareMemory(memory)}
                            />
                          ))}
                        </div>
                      )}
                    </TabsContent>
                  )
                )}
              </Tabs>
            </TabsContent>
          </Tabs>
          </div>
          </div>
            </div>
          </div>
        </div>
      </div>

      <StoryEditorModal
        isOpen={isStoryModalOpen}
        onClose={async () => {
          setIsStoryModalOpen(false);
          setSelectedMemory(null);

          setIsLoadingFiles(true);

          await new Promise(resolve => setTimeout(resolve, 2000));

          if (mainView === 'file-types') {
            await loadFiles(activeTab);
          } else if (mainView === 'my-files') {
            await loadFolderContents(currentFolderId);
          }

          setIsLoadingFiles(false);
        }}
        memory={selectedMemory?.id ? selectedMemory : null}
        initialFiles={!selectedMemory?.id ? selectedMemory?.attachments : undefined}
        initialType={
          !selectedMemory?.id
            ? (selectedMemory?.type || (mainView === 'file-types' ? activeTab.slice(0, -1) : undefined))
            : undefined
        }
      />

      <ViewMemoryModal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedMemory(null);
        }}
        memory={selectedMemory}
        onEdit={() => {
          setIsViewModalOpen(false);
          handleEditMemory(selectedMemory);
        }}
        onShare={() => {
          setIsViewModalOpen(false);
          setIsShareModalOpen(true);
        }}
        onDelete={() => {
          if (selectedMemory?.id) {
            handleDeleteMemory(selectedMemory.id, selectedMemory.title, selectedMemory.fileCount || selectedMemory.files?.length || 0);
          }
        }}
        onManageShares={() => {
          setIsViewModalOpen(false);
          setIsManageSharesModalOpen(true);
        }}
        hideActions={false}
        isOwner={
          // Owner if: no filter, or "by me" filters (tagged-others, shared-by-me)
          tagFilter === 'all' && sharedFilter === 'none' ||
          tagFilter === 'tagged-others' ||
          sharedFilter === 'shared-by-me'
        }
        shareContext={
          sharedFilter === 'shared-with-me' ? 'shared-with-me' :
          sharedFilter === 'shared-by-me' ? 'shared-by-me' :
          tagFilter === 'tagged-me' ? 'tagged-with-me' :
          tagFilter === 'tagged-others' ? 'tagged-by-me' :
          null
        }
      />

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => {
          setIsShareModalOpen(false);
          setSelectedMemory(null);
        }}
        memory={selectedMemory}
        onShareSuccess={() => {
          // Reload shared memories if viewing shared-by-me
          if (sharedFilter === 'shared-by-me') {
            loadSharedMemories('shared-by-me');
          }
        }}
      />

      <ManageSharesModal
        isOpen={isManageSharesModalOpen}
        onClose={() => {
          setIsManageSharesModalOpen(false);
          setSelectedMemory(null);
        }}
        memory={selectedMemory}
        onSharesUpdated={() => {
          // Reload shared memories
          if (sharedFilter !== 'none') {
            loadSharedMemories(sharedFilter);
          }
        }}
      />

      <CreateFolderModal
        isOpen={isCreateFolderModalOpen}
        onClose={() => setIsCreateFolderModalOpen(false)}
        onCreateFolder={handleCreateFolder}
      />

      <RenameModal
        isOpen={isRenameModalOpen}
        onClose={() => {
          setIsRenameModalOpen(false);
          setSelectedItem(null);
        }}
        item={selectedItem}
        onRename={handleRename}
      />

      <ShareItemModal
        isOpen={isShareItemModalOpen}
        onClose={() => {
          setIsShareItemModalOpen(false);
          setSelectedItem(null);
        }}
        item={selectedItem}
        onShareComplete={() => {
          if (mainView === 'my-files') {
            loadFolderContents(currentFolderId);
          } else if (mainView === 'shared') {
            loadSharedFiles();
          }
        }}
      />

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will move "{itemToDelete?.name}" to trash. You can restore it later from the trash.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              setIsDeleteConfirmOpen(false);
              setItemToDelete(null);
            }}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteItem}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isMemoryDeleteConfirmOpen} onOpenChange={setIsMemoryDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Memory?</AlertDialogTitle>
            <AlertDialogDescription>
              {(memoryToDelete?.fileCount || 0) <= 1 ? (
                <>
                  This memory will be permanently deleted and cannot be recovered.
                  Are you sure you want to continue?
                </>
              ) : (
                <>
                  This will permanently delete this memory and all {memoryToDelete?.fileCount} files associated with it.
                  All the contents of this memory will be removed and cannot be recovered.
                  Are you sure you want to continue?
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {
              setIsMemoryDeleteConfirmOpen(false);
              setMemoryToDelete(null);
            }}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteMemory}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Memory
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <FolderPickerModal
        isOpen={isFolderPickerOpen}
        onClose={() => {
          setIsFolderPickerOpen(false);
          setItemToMove(null);
        }}
        onSelect={handleFolderPickerSelect}
        title="Move to Folder"
        confirmLabel="Move Here"
        currentItemId={itemToMove?.id}
        currentPath={itemToMove?.path}
      />
    </div>
  );
};

export default Vault;
