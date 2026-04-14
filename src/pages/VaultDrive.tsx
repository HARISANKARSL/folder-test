import React, { useState, useEffect, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import {
  Upload,
  FolderPlus,
  Search,
  Grid3x3,
  List,
  Loader2,
  File as FileIcon,
} from 'lucide-react';
import vaultService, {
  VaultFile,
  ItemType,
  StorageInfo as StorageInfoType,
} from '@/api/vaultService';
import StorageInfo from '@/components/vault/StorageInfo';
import FolderBreadcrumb, { BreadcrumbItem } from '@/components/vault/FolderBreadcrumb';
import FileGridItem from '@/components/vault/FileGridItem';
import ShareItemModal from '@/components/vault/ShareItemModal';
import RenameModal from '@/components/vault/RenameModal';
import CreateFolderModal from '@/components/vault/CreateFolderModal';
import { createTUSUpload, formatFileSize } from '@/services/tusUploadService';
import * as tus from 'tus-js-client';

const VaultDrive = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'my-files' | 'shared'>('my-files');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  // Navigation state
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [breadcrumbPath, setBreadcrumbPath] = useState<BreadcrumbItem[]>([]);

  // Data state
  const [items, setItems] = useState<VaultFile[]>([]);
  const [sharedItems, setSharedItems] = useState<VaultFile[]>([]);
  const [storageInfo, setStorageInfo] = useState<StorageInfoType | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Modal state
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<VaultFile | null>(null);
  const [itemToDelete, setItemToDelete] = useState<VaultFile | null>(null);

  // Upload state
  const [uploadProgress, setUploadProgress] = useState<Map<string, number>>(new Map());
  const [activeUploads, setActiveUploads] = useState<Map<string, tus.Upload>>(new Map());

  // Load storage info
  useEffect(() => {
    loadStorageInfo();
  }, []);

  // Load folder contents when navigation changes
  useEffect(() => {
    if (activeTab === 'my-files') {
      loadFolderContents(currentFolderId);
    } else {
      loadSharedFiles();
    }
  }, [currentFolderId, activeTab]);

  const loadStorageInfo = async () => {
    try {
      const response = await vaultService.getStorageInfo();
      if (response.success) {
        setStorageInfo(response.data);
      }
    } catch (error: any) {
      console.error('[VaultDrive] Error loading storage info:', error);
    }
  };

  const loadFolderContents = async (folderId: string | null) => {
    setIsLoading(true);
    try {
      const response = await vaultService.getFolderContents(folderId);
      if (response.success) {
        setItems(response.data);
      }
    } catch (error: any) {
      toast({
        title: 'Error loading files',
        description: error.message || 'Failed to load folder contents',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadSharedFiles = async () => {
    setIsLoading(true);
    try {
      const response = await vaultService.getSharedWithMe();
      if (response.success) {
        setSharedItems(response.data);
      }
    } catch (error: any) {
      toast({
        title: 'Error loading shared files',
        description: error.message || 'Failed to load shared files',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigateToFolder = (folderId: string | null) => {
    setCurrentFolderId(folderId);

    // Update breadcrumb path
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
      // Open file preview using CDN URL
      try {
        const response = await vaultService.getCdnDownloadUrl(item.id);
        if (response.success && response.data.url) {
          window.open(response.data.url, '_blank');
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
      // Ensure parentId is null at root, not undefined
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
        // Handle API response with success: false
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
        loadFolderContents(currentFolderId);
      }
    } catch (error: any) {
      toast({
        title: 'Error renaming',
        description: error.message || 'Failed to rename item',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = (item: VaultFile) => {
    setItemToDelete(item);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;

    try {
      const response = await vaultService.moveToTrash(itemToDelete.id, itemToDelete.itemType);
      if (response.success) {
        toast({
          title: 'Moved to trash',
          description: `"${itemToDelete.name}" has been moved to trash`,
        });
        loadFolderContents(currentFolderId);
        loadStorageInfo();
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

  const handleDownload = async (item: VaultFile) => {
    try {
      const response = await vaultService.getCdnDownloadUrl(item.id);
      if (response.success && response.data.url) {
        const link = document.createElement('a');
        link.href = response.data.url;
        link.download = item.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error: any) {
      toast({
        title: 'Error downloading file',
        description: error.message || 'Failed to get download URL',
        variant: 'destructive',
      });
    }
  };

  const handleFileUpload = async (files: FileList) => {
    const fileArray = Array.from(files);

    for (const file of fileArray) {
      const uploadId = `${file.name}-${Date.now()}`;

      try {
        const upload = await createTUSUpload({
          file,
          metadata: {
            filename: file.name,
            filetype: file.type,
            // Send null for root folder, or the actual folder ID when inside a folder
            parentId: currentFolderId ?? null,
            eventDescription: `Uploaded to ${breadcrumbPath[breadcrumbPath.length - 1]?.name || 'My Files'}`,
            eventTime: new Date().toISOString(),
          },
          onProgress: (bytesUploaded, bytesTotal) => {
            const progress = Math.round((bytesUploaded / bytesTotal) * 100);
            setUploadProgress(prev => new Map(prev).set(uploadId, progress));
          },
          onSuccess: async (uploadUrl) => {
            // Wait 3 seconds before cleaning up and reloading
            await new Promise(resolve => setTimeout(resolve, 3000));

            setUploadProgress(prev => {
              const newMap = new Map(prev);
              newMap.delete(uploadId);
              return newMap;
            });
            setActiveUploads(prev => {
              const newMap = new Map(prev);
              newMap.delete(uploadId);
              return newMap;
            });

            await loadFolderContents(currentFolderId);
            await loadStorageInfo();

            toast({
              title: 'Upload complete',
              description: `${file.name} has been uploaded successfully`,
            });
          },
          onError: (error) => {
            toast({
              title: 'Upload failed',
              description: `${file.name}: ${error.message}`,
              variant: 'destructive',
            });
            setUploadProgress(prev => {
              const newMap = new Map(prev);
              newMap.delete(uploadId);
              return newMap;
            });
          },
        });

        setActiveUploads(prev => new Map(prev).set(uploadId, upload));
        upload.start();
      } catch (error: any) {
        toast({
          title: 'Upload error',
          description: error.message || 'Failed to start upload',
          variant: 'destructive',
        });
      }
    }
  };

  const filteredItems = (activeTab === 'my-files' ? items : sharedItems).filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const hasActiveUploads = uploadProgress.size > 0;

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Vault</h1>
            <p className="text-muted-foreground">
              Store and share your family memories securely
            </p>
          </div>
        </div>

        {/* Storage Info */}
        {storageInfo && (
          <StorageInfo
            totalBytes={storageInfo.totalBytes}
            usedBytes={storageInfo.usedBytes}
          />
        )}

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
          <TabsList>
            <TabsTrigger value="my-files">My Files</TabsTrigger>
            <TabsTrigger value="shared">Shared Files</TabsTrigger>
          </TabsList>

          <TabsContent value="my-files" className="space-y-4">
            {/* Toolbar */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => setIsCreateFolderModalOpen(true)}
                  variant="outline"
                >
                  <FolderPlus className="h-4 w-4 mr-2" />
                  New Folder
                </Button>
                <Button asChild>
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Files
                  </label>
                </Button>
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) {
                      handleFileUpload(e.target.files);
                      e.target.value = '';
                    }
                  }}
                />
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search files..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                >
                  {viewMode === 'grid' ? (
                    <List className="h-4 w-4" />
                  ) : (
                    <Grid3x3 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Breadcrumb */}
            {breadcrumbPath.length > 0 && (
              <FolderBreadcrumb
                path={breadcrumbPath}
                onNavigate={handleNavigateToFolder}
              />
            )}

            {/* Upload Progress Modal - Glassmorphic Design */}
            <Dialog open={hasActiveUploads} onOpenChange={() => {}}>
              <DialogContent className="sm:max-w-md border-0 bg-white/80 backdrop-blur-xl shadow-2xl">
                <DialogHeader className="sr-only">
                  <DialogTitle>Uploading Files</DialogTitle>
                  <DialogDescription>
                    {uploadProgress.size} file{uploadProgress.size > 1 ? 's' : ''} in progress
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {/* Header */}
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center shadow-lg">
                      <Upload className="h-7 w-7 text-white" />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-gray-900">
                        Uploading Files
                      </p>
                      <p className="text-sm text-gray-600">
                        {uploadProgress.size} file{uploadProgress.size > 1 ? 's' : ''} in progress
                      </p>
                    </div>
                  </div>

                  {/* Upload List */}
                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {Array.from(uploadProgress.entries()).map(([id, progress]) => {
                      const fileName = id.split('-')[0];
                      return (
                        <div key={id} className="space-y-2 p-3 bg-white/50 rounded-lg">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-900 font-medium truncate flex-1">{fileName}</span>
                            <span className="text-teal-600 font-semibold ml-2">{progress}%</span>
                          </div>
                          <Progress
                            value={progress}
                            className="h-2 bg-gray-200/50 [&>div]:bg-gradient-to-r [&>div]:from-teal-500 [&>div]:to-teal-600 rounded-full"
                          />
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-xs text-gray-500 text-center">
                    Please wait while your files are being uploaded
                  </p>
                </div>
              </DialogContent>
            </Dialog>

            {/* Files Grid */}
            {isLoading ? (
              <Card className="p-12">
                <div className="flex flex-col items-center justify-center gap-4">
                  <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
                  <p className="text-muted-foreground">Loading files...</p>
                </div>
              </Card>
            ) : filteredItems.length === 0 ? (
              <Card className="p-12">
                <div className="flex flex-col items-center justify-center gap-4">
                  <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
                    <FileIcon className="h-12 w-12 text-muted-foreground" />
                  </div>
                  <div className="text-center">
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
                        <Button
                          variant="outline"
                          onClick={() => setIsCreateFolderModalOpen(true)}
                        >
                          <FolderPlus className="h-4 w-4 mr-2" />
                          New Folder
                        </Button>
                        <Button asChild>
                          <label htmlFor="file-upload-empty" className="cursor-pointer">
                            <Upload className="h-4 w-4 mr-2" />
                            Upload Files
                          </label>
                        </Button>
                        <input
                          id="file-upload-empty"
                          type="file"
                          multiple
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files) {
                              handleFileUpload(e.target.files);
                              e.target.value = '';
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredItems.map((item) => (
                  <FileGridItem
                    key={item.id}
                    item={item}
                    onOpen={handleOpenItem}
                    onRename={(item) => {
                      setSelectedItem(item);
                      setIsRenameModalOpen(true);
                    }}
                    onDelete={handleDelete}
                    onShare={(item) => {
                      setSelectedItem(item);
                      setIsShareModalOpen(true);
                    }}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="shared" className="space-y-4">
            {/* Shared Files Content */}
            {isLoading ? (
              <Card className="p-12">
                <div className="flex flex-col items-center justify-center gap-4">
                  <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
                  <p className="text-muted-foreground">Loading shared files...</p>
                </div>
              </Card>
            ) : filteredItems.length === 0 ? (
              <Card className="p-12">
                <div className="flex flex-col items-center justify-center gap-4">
                  <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
                    <FileIcon className="h-12 w-12 text-muted-foreground" />
                  </div>
                  <div className="text-center">
                    <h3 className="text-lg font-semibold mb-2">No shared files</h3>
                    <p className="text-muted-foreground">
                      Files shared with you will appear here
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredItems.map((item) => (
                  <FileGridItem
                    key={item.id}
                    item={item}
                    onOpen={handleOpenItem}
                    onRename={(item) => {
                      setSelectedItem(item);
                      setIsRenameModalOpen(true);
                    }}
                    onDelete={handleDelete}
                    onShare={(item) => {
                      setSelectedItem(item);
                      setIsShareModalOpen(true);
                    }}
                    onDownload={handleDownload}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Modals */}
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
        isOpen={isShareModalOpen}
        onClose={() => {
          setIsShareModalOpen(false);
          setSelectedItem(null);
        }}
        item={selectedItem}
        onShareComplete={() => {
          loadFolderContents(currentFolderId);
        }}
      />

      {/* Delete Confirmation Dialog */}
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
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default VaultDrive;
