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
  SlidersHorizontal,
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
import { CreateStoryModal } from "@/components/vault/CreateStoryModal";
import { StoryViewer } from "@/components/vault/StoryViewer";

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
  const [isCreateStoryOpen, setIsCreateStoryOpen] = useState(false);
  const [isStoryViewerOpen, setIsStoryViewerOpen] = useState(false);
  const [selectedStoryUser, setSelectedStoryUser] = useState<any>(null);
  console.log("selectedStoryUser", selectedStoryUser)
  const mockStories = [
    { id: 1, title: 'Summer Vacay', user: { name: 'Hari Sankar', initials: 'H', avatar: null }, hasUnseen: true },
    { id: 2, title: 'Wedding Memories', user: { name: 'Alice Smith', initials: 'AS', avatar: null }, hasUnseen: true },
    { id: 3, title: 'Family Dinner', user: { name: 'Uncle Bob', initials: 'UB', avatar: null }, hasUnseen: false },
  ];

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
      <div className="container mx-auto px-4 py-4">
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

            <div className="flex-1 min-w-0 flex flex-col gap-4">
              <div className="mb-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-1">Memories & Stories</h1>
                <p className="text-sm text-gray-500">
                  {totalMemoriesCount} memories in your family tree · {collections.all?.filter(c => c.fileCount > 0).length || folderItems.filter(i => i.itemType === 'FOLDER').length || 0} albums · 0 stories
                </p>
              </div>

              {/* Top Tabs & Actions */}
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-gray-200 pb-px mb-6 gap-4">
                <div className="flex gap-6 relative translate-y-px">
                  <button
                    onClick={() => { setMainView('file-types'); setSharedFilter('none'); }}
                    className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${mainView === 'file-types' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                  >
                    Posts
                  </button>
                  <button
                    onClick={() => { setMainView('my-files'); setSharedFilter('none'); }}
                    className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${mainView === 'my-files' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                  >
                    Albums
                  </button>
                  <button
                    onClick={() => { setMainView('shared'); setSharedFilter('shared-with-me'); }}
                    className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${mainView === 'shared' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                  >
                    Stories
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search Memories..."
                      value={searchInput}
                      onChange={e => setSearchInput(e.target.value)}
                      onKeyDown={handleSearchKeyDown}
                      onBlur={handleSearch}
                      className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm w-full md:w-64 outline-none focus:border-primary transition-colors focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="gap-2 h-[38px] text-gray-700 font-medium bg-white border-gray-200 hover:bg-gray-50 shadow-sm rounded-lg">
                    <SlidersHorizontal className="w-4 h-4" /> Filter
                  </Button>
                </div>
              </div>

              {/* Content Area */}
              <div className="bg-transparent">
                <div className="flex flex-col gap-4">
                  {/* Filters Row */}
                  {showFilters && mainView === 'file-types' && (
                    <div className="flex flex-col sm:flex-row gap-3 animate-in slide-in-from-top-2 p-4 bg-white border border-gray-100 rounded-xl shadow-sm mb-2">
                      <div className="flex-1">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Relation</label>
                        <Input
                          placeholder="e.g. self, father"
                          value={filters.relation}
                          onChange={e => setFilters({ ...filters, relation: e.target.value })}
                          className="h-9 focus-visible:ring-primary/20"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Event Type</label>
                        <Input
                          placeholder="e.g. birthday, wedding"
                          value={filters.event}
                          onChange={e => setFilters({ ...filters, event: e.target.value })}
                          className="h-9 focus-visible:ring-primary/20"
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Year</label>
                        <Input
                          placeholder="e.g. 2023"
                          value={filters.year}
                          onChange={e => setFilters({ ...filters, year: e.target.value })}
                          className="h-9 focus-visible:ring-primary/20"
                        />
                      </div>
                    </div>
                  )}

                  {mainView === 'file-types' && (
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
                      showFilters={false}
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
                  )}

                  {mainView === 'my-files' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between mb-4 mt-2 border-b border-gray-100 pb-4">
                        <h3 className="text-sm font-semibold text-gray-500 tracking-wider uppercase">ALBUMS</h3>
                        <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="create">
                          <Button
                            onClick={() => setIsCreateFolderModalOpen(true)}
                            variant="ghost"
                            className="text-primary hover:text-primary hover:bg-primary/10 gap-1.5 h-8 px-3"
                          >
                            <Plus className="h-4 w-4" />
                            New Album
                          </Button>
                        </PermissionGate>
                      </div>

                      {breadcrumbPath.length > 0 && (
                        <div className="mb-4">
                          <FolderBreadcrumb
                            path={breadcrumbPath}
                            onNavigate={handleNavigateToFolder}
                          />
                        </div>
                      )}

                      {isLoadingFiles ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                          {Array.from({ length: 5 }).map((_, index) => (
                            <Card key={index} className="overflow-hidden border border-gray-100 shadow-sm rounded-xl">
                              <CardContent className="p-4 space-y-3">
                                <Skeleton className="h-16 w-16 rounded-xl bg-gray-100 mx-auto" />
                                <Skeleton className="h-4 w-3/4 mx-auto" />
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      ) : filteredItems.length === 0 ? (
                        currentFolderId !== null ? (
                          <div className="flex flex-col items-center justify-center py-24 text-center">
                            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 border border-primary/20">
                              <Camera className="w-7 h-7 text-primary" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No memories yet</h3>
                            <p className="text-gray-500 mb-8 max-w-[300px]">Start preserving your family's story by uploading photos, videos, or documents.</p>
                            <PermissionGate featureCode={FEATURES.VAULT_MANAGEMENT} action="create">
                              <Button onClick={() => setIsStoryModalOpen(true)} className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white shadow-md rounded-xl h-11 px-8">
                                <Plus className="h-4 w-4 mr-2" />
                                Add Memory
                              </Button>
                            </PermissionGate>
                          </div>
                        ) : (
                          <div className="text-center py-16">
                            <div className="w-16 h-16 mx-auto bg-gray-100 rounded-2xl flex items-center justify-center mb-4 border border-gray-200">
                              <FolderIcon className="h-8 w-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No albums yet</h3>
                            <p className="text-gray-500 mb-6">Create an album to organize your family memories.</p>
                          </div>
                        )
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                          {filteredItems.map((item) => (
                            <div
                              key={item.id}
                              onClick={() => handleOpenItem(item)}
                              className="group flex flex-col bg-white border border-gray-200 hover:border-primary/50 hover:shadow-md transition-all rounded-2xl p-5 cursor-pointer"
                            >
                              <div className="flex-1 flex flex-col items-center justify-center py-4">
                                <div className="w-20 h-20 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-primary/5 group-hover:scale-105 transition-all relative overflow-hidden">
                                  {item.itemType === 'FOLDER' ? (
                                    <>
                                      <FolderIcon className="w-10 h-10 text-gray-400 group-hover:text-primary transition-colors" />
                                      <div className="absolute inset-x-0 bottom-1.5 flex justify-center">
                                        <span className="text-[10px] font-medium text-gray-500 group-hover:text-primary/70">{item.sizeBytes || 0} items</span>
                                      </div>
                                    </>
                                  ) : (
                                    <div className="w-full h-full relative" style={{ backgroundImage: `url(${item.s3Url || ''})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                                      {!item.s3Url && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                                          {item.fileType === 'IMAGE' ? <Camera className="w-8 h-8 text-gray-400" /> :
                                            item.fileType === 'VIDEO' ? <Video className="w-8 h-8 text-gray-400" /> :
                                              <FileText className="w-8 h-8 text-gray-400" />}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                                <p className="text-sm font-semibold text-gray-900 text-center truncate w-full group-hover:text-primary">{item.name}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {mainView === 'shared' && (
                    <div className="py-6 min-h-[500px]">
                      <div className="flex gap-4 overflow-x-auto pb-6 px-1 snap-x scrollbar-hide">
                        {/* Create Bubble */}
                        <div className="flex flex-col items-center gap-2 cursor-pointer snap-start min-w-[72px]" onClick={() => setIsCreateStoryOpen(true)}>
                          <div className="w-16 h-16 rounded-full border border-dashed border-primary/50 flex items-center justify-center bg-white/50 backdrop-blur-sm hover:bg-primary/5 transition-colors shadow-sm relative overflow-hidden">
                            <Plus className="w-6 h-6 text-primary absolute" />
                          </div>
                          <span className="text-xs font-semibold text-gray-700">Create</span>
                        </div>

                        {/* Story Bubbles */}
                        {mockStories.map(story => (
                          <div key={story.id} className="flex flex-col items-center gap-2 cursor-pointer snap-start min-w-[72px]" onClick={() => { setSelectedStoryUser(story); setIsStoryViewerOpen(true); }}>
                            <div className={`w-16 h-16 rounded-full p-[2px] transition-transform hover:scale-105 ${story.hasUnseen ? 'bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500' : 'bg-gray-300'}`}>
                              <div className="w-full h-full rounded-full border-[3px] border-white/90 bg-gray-100 flex items-center justify-center overflow-hidden">
                                {story.user.avatar ? <img src={story.user.avatar} className="w-full h-full object-cover" /> : <span className="text-[17px] font-bold text-gray-700 leading-none">{story.user.initials}</span>}

                              </div>
                            </div>
                            <span className="text-xs font-medium text-gray-700 truncate w-full text-center px-1">{story.user.name.split(' ')[0]}</span>
                          </div>
                        ))}
                      </div>

                      {/* Optional Archival view for stories */}
                      <div className="mt-8 pt-8 border-t border-gray-100/50">
                        <div className="flex items-center justify-between px-2 mb-6">
                          <h3 className="text-[15px] font-semibold text-gray-500 uppercase tracking-wider">Your Story Archive</h3>
                          <Button variant="ghost" className="text-sm text-primary font-medium hover:bg-primary/5 px-3 h-8">View All</Button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                          {[1, 2, 3, 4].map(id => (
                            <div key={id} className="aspect-[9/16] rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-gray-200/60 shadow-sm relative overflow-hidden group cursor-pointer hover:border-primary/40 transition-colors">
                              <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-xl opacity-20">Story {id}</span>
                              </div>
                              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent p-3 pt-8">
                                <p className="text-white text-xs font-medium truncate">Yesterday</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CreateStoryModal isOpen={isCreateStoryOpen} onClose={() => setIsCreateStoryOpen(false)} />
      <StoryViewer isOpen={isStoryViewerOpen} onClose={() => setIsStoryViewerOpen(false)} storyUser={selectedStoryUser} />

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
