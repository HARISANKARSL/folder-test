import { apiClient } from './base';

// File type enum matching the API
export enum FileType {
  ALL = 'ALL',
  IMAGE = 'IMAGE',
  AUDIO = 'AUDIO',
  VIDEO = 'VIDEO',
  DOCUMENT = 'DOCUMENT'
}

// File item type
export enum ItemType {
  FILE = 'FILE',
  FOLDER = 'FOLDER'
}

// Vault file interface
export interface VaultFile {
  id: string;
  parentId: string | null;
  itemType: ItemType;
  name: string;
  path: string;
  sizeBytes: number;
  mimeType: string;
  fileType: FileType;
  trashed: boolean;
  eventDescription?: string;
  eventTime?: string;
  title?: string | null;
  familyMember?: string | null;
  eventType?: string | null;
  tags?: string[] | null;
  collectionName?: string | null;  // Collection name for organizing memories
  createdAt: string;
  updatedAt: string;
  s3Url?: string; // S3 URL for file access
  coverImageUrl?: string; // Cover image URL for folder/collection display
  coverImageId?: string; // ID of the cover image file
  sharedWith?: SharedUser[]; // Users this item is shared with
  sharedWithUserIds?: string[]; // Array of user IDs this is shared with (new API format)
  ownerId?: string; // Owner user ID
  permissions?: Permission; // Current user's permissions
  taggedUsers?: TaggedUser[]; // Users tagged in this memory
  taggedUserIds?: string[]; // Array of user IDs who are tagged (new API format)
}

// Sharing interfaces
export interface SharedUser {
  userId: string;
  userName: string;
  userEmail: string;
  permission: Permission;
  sharedAt: string;
}

// Tagged user interface for tagging people in memories
export interface TaggedUser {
  userId: string;
  userName: string;
  userEmail?: string;
  avatar?: string;
}

// Tag record returned by tagged-to-me / tagged-by-me APIs
export interface TagRecord {
  id: string;
  itemId: string;
  itemName: string;
  itemTitle: string;
  taggedUserId: string;
  taggedByUserId: string;
  createdAt: string;
  item: {
    id: string;
    parentId: string | null;
    itemType: string;
    name: string;
    path: string;
    sizeBytes: number;
    mimeType: string;
    trashed: boolean;
    trashedAt?: string;
    eventDescription?: string;
    eventTime?: string;
    fileType: string;
    title?: string;
    familyMember?: string;
    eventType?: string;
    tags?: string[];
    createdAt: string;
    updatedAt: string;
    coverImageIdOne?: string;
    coverImageIdTwo?: string;
    totalCount?: number;
  };
}

// Share record returned by share APIs
export interface ShareRecord {
  id: string;
  itemId: string;
  itemName: string;
  itemTitle: string;
  sharedWithUserId: string;
  sharedWithUserName?: string;
  sharedWithUserEmail?: string;
  sharedByUserId: string;
  sharedByUserName?: string;
  permission: string;
  expiresAt: string | null;
  expired: boolean;
  unlimited: boolean;
  createdAt: string;
  item: VaultFile;
}

export enum Permission {
  VIEW = 'VIEW',
  EDIT = 'EDIT',
  SHARE = 'SHARE',
  OWNER = 'OWNER'
}

export enum ShareType {
  SPECIFIC_USERS = 'SPECIFIC_USERS',
  ANYONE_WITH_LINK = 'ANYONE_WITH_LINK',
  PRIVATE = 'PRIVATE'
}

export interface ShareSettings {
  shareType: ShareType;
  allowedUsers: Array<{
    userId: string;
    permission: Permission;
  }>;
  linkPermission?: Permission;
}

// Storage info interface
export interface StorageInfo {
  totalBytes: number;
  usedBytes: number;
  availableBytes: number;
}

// Collection interface
export interface Collection {
  id: string;
  name: string;
  userId: string;
  createdAt: string;
  fileCount?: number;
}

// API Response
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
  message?: string;
}

class VaultService {
  private baseEndpoint = 'vault/vault/api/v1/files';
  private baseEndpointFolder = 'vault/vault/api/v1/folders';
  private baseEndpointShared = 'vault/vault/api/v1/shares';

  /**
   * Get all files by type (ALL, IMAGE, AUDIO, VIDEO, DOCUMENT)
   * @param fileType - The type of files to retrieve
   * @returns Promise with array of vault files
   */
  async getFilesByType(fileType: FileType, params?: { q?: string; familyMember?: string; year?: string; eventType?: string }): Promise<ApiResponse<VaultFile[]>> {
    try {
      const queryParams = new URLSearchParams();
      if (params?.q) queryParams.append('q', params.q);
      if (params?.familyMember) queryParams.append('familyMember', params.familyMember);
      if (params?.year) queryParams.append('year', params.year);
      if (params?.eventType) queryParams.append('eventType', params.eventType);

      const queryString = queryParams.toString();
      const url = queryString
        ? `${this.baseEndpoint}/by-type/${fileType}?${queryString}`
        : `${this.baseEndpoint}/by-type/${fileType}`;

      const response = await apiClient.get<ApiResponse<VaultFile[]>>(url);
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching ${fileType} files:`, error);
      throw error;
    }
  }

  /**
   * Get all image files
   */
  async getImages(): Promise<ApiResponse<VaultFile[]>> {
    return this.getFilesByType(FileType.IMAGE);
  }

  /**
   * Get all video files
   */
  async getVideos(): Promise<ApiResponse<VaultFile[]>> {
    return this.getFilesByType(FileType.VIDEO);
  }

  /**
   * Get all audio files
   */
  async getAudio(): Promise<ApiResponse<VaultFile[]>> {
    return this.getFilesByType(FileType.AUDIO);
  }

  /**
   * Get all document files
   */
  async getDocuments(): Promise<ApiResponse<VaultFile[]>> {
    return this.getFilesByType(FileType.DOCUMENT);
  }

  /**
   * Get all files
   */
  async getAllFiles(): Promise<ApiResponse<VaultFile[]>> {
    return this.getFilesByType(FileType.ALL);
  }

  /**
   * Get file by ID
   * @param fileId - The ID of the file
   */
  async getFileById(fileId: string): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.get<ApiResponse<VaultFile>>(
        `${this.baseEndpoint}/${fileId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching file ${fileId}:`, error);
      throw error;
    }
  }

  /**
   * Permanently delete file by ID (must be in trash first)
   * @param fileId - The ID of the file to delete
   */
  async deleteFile(fileId: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(
        `${this.baseEndpoint}/${fileId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error deleting file ${fileId}:`, error);
      throw error;
    }
  }

  /**
   * Permanently delete folder by ID (must be in trash first)
   * @param folderId - The ID of the folder to delete
   */
  async deleteFolder(folderId: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(
        `${this.baseEndpointFolder}/${folderId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error deleting folder ${folderId}:`, error);
      throw error;
    }
  }

  /**
   * Permanently delete item by ID (must be in trash first)
   * @param itemId - The ID of the item to delete
   * @param itemType - The type of item (FILE or FOLDER)
   */
  async deleteItem(itemId: string, itemType: ItemType = ItemType.FILE): Promise<ApiResponse<void>> {
    if (itemType === ItemType.FOLDER) {
      return this.deleteFolder(itemId);
    } else {
      return this.deleteFile(itemId);
    }
  }

  /**
   * Upload a file directly to the vault
   * @param file - The file to upload
   * @param parentId - Parent folder ID (null for root)
   * @param eventDescription - Optional event description
   * @param eventTime - Optional event time
   * @param onProgress - Optional progress callback
   * @returns Promise with created file
   */
  async uploadFile(
    file: File,
    parentId: string | null = null,
    eventDescription?: string,
    eventTime?: string,
    onProgress?: (progress: number) => void
  ): Promise<ApiResponse<VaultFile>> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (parentId) {
        formData.append('parentId', parentId);
      }
      if (eventDescription) {
        formData.append('eventDescription', eventDescription);
      }
      if (eventTime) {
        formData.append('eventTime', eventTime);
      }

      const response = await apiClient.post<ApiResponse<VaultFile>>(
        `${this.baseEndpoint}/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
              const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              onProgress(progress);
            }
          },
        }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error uploading file:`, error);
      throw error;
    }
  }

  /**
   * Register a file that was uploaded externally (e.g., via TUS)
   * @param fileData - File registration data
   * @returns Promise with created file
   */
  async registerFile(fileData: {
    name: string;
    storageKey: string;
    storageBucket: string;
    sizeBytes: number;
    mimeType: string;
    etag?: string;
    parentId?: string | null;
    eventDescription?: string;
    eventTime?: string;
  }): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.post<ApiResponse<VaultFile>>(
        `${this.baseEndpoint}/register`,
        fileData
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error registering file:`, error);
      throw error;
    }
  }

  /**
   * Update file metadata (eventDescription, eventTime)
   * @param fileId - File ID
   * @param metadata - Metadata to update
   * @returns Promise with updated file
   */
  async updateFileMetadata(fileId: string, metadata: {
    title?: string;
    familyMember?: string;
    eventType?: string;
    tags?: string[];
    eventDescription?: string;
    eventTime?: string;
  }): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.patch<ApiResponse<VaultFile>>(
        `${this.baseEndpoint}/${fileId}/update`,
        {
          title: metadata.title,
          familyMember: metadata.familyMember,
          eventType: metadata.eventType,
          tags: metadata.tags,
          eventDescription: metadata.eventDescription,
          eventTime: metadata.eventTime,
        }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error updating file metadata:`, error);
      throw error;
    }
  }

  /**
   * Update file metadata
   * @param fileId - The ID of the file
   * @param updates - Partial file data to update
   */
  async updateFile(
    fileId: string,
    updates: Partial<VaultFile>
  ): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.patch<ApiResponse<VaultFile>>(
        `${this.baseEndpoint}/${fileId}`,
        updates
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error updating file ${fileId}:`, error);
      throw error;
    }
  }

  /**
   * Move file to a different folder
   * @param fileId - The ID of the file
   * @param parentId - New parent folder ID (null for root)
   * @returns Promise with updated file
   */
  async moveFile(fileId: string, parentId: string | null): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.patch<ApiResponse<VaultFile>>(
        `${this.baseEndpoint}/${fileId}/move`,
        { parentId }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error moving file:`, error);
      throw error;
    }
  }

  /**
   * Move folder to a different parent folder
   * @param folderId - The ID of the folder
   * @param parentId - New parent folder ID (null for root)
   * @returns Promise with updated folder
   */
  async moveFolder(folderId: string, parentId: string | null): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.patch<ApiResponse<VaultFile>>(
        `${this.baseEndpointFolder}/${folderId}/move`,
        { parentId }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error moving folder:`, error);
      throw error;
    }
  }

  /**
   * Move item (file or folder) to a different parent folder
   * @param itemId - The ID of the item
   * @param parentId - New parent folder ID (null for root)
   * @param itemType - The type of item (FILE or FOLDER)
   * @returns Promise with updated item
   */
  async moveItem(itemId: string, parentId: string | null, itemType: ItemType = ItemType.FILE): Promise<ApiResponse<VaultFile>> {
    if (itemType === ItemType.FOLDER) {
      return this.moveFolder(itemId, parentId);
    } else {
      return this.moveFile(itemId, parentId);
    }
  }

  async getFolderContents(folderId: string | null = null): Promise<ApiResponse<{
    folder: VaultFile | null;
    contents: VaultFile[];
  }>> {
    try {
      const endpoint = `${this.baseEndpointFolder}/contents`;
      const params = folderId ? { folderId } : {};

      const response = await apiClient.get<ApiResponse<any>>(endpoint, { params });

      // Handle both old array response and new { folder, contents } structure
      const data = response.data?.data;
      if (data && typeof data === 'object' && 'contents' in data) {
        // New API response structure: { folder, contents }
        return {
          success: response.data.success,
          data: {
            folder: data.folder || null,
            contents: Array.isArray(data.contents) ? data.contents : [],
          },
          timestamp: response.data.timestamp,
          message: response.data.message,
        };
      } else {
        // Old API response structure: direct array
        return {
          success: response.data.success,
          data: {
            folder: null,
            contents: Array.isArray(data) ? data : [],
          },
          timestamp: response.data.timestamp,
          message: response.data.message,
        };
      }
    } catch (error: any) {
      console.error(`[VaultService] Error fetching folder contents:`, error);
      throw error;
    }
  }

  /**
   * Get folder details by ID
   * @param folderId - The folder ID to fetch
   * @returns Promise with folder data
   */
  async getFolderById(folderId: string): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.get<ApiResponse<VaultFile>>(
        `${this.baseEndpointFolder}/${folderId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching folder ${folderId}:`, error);
      throw error;
    }
  }

  /**
   * List all items in the vault (files and folders)
   * Similar to Google Drive's "All Files" view
   * @returns Promise with array of all vault files/folders
   */
  async listAllItems(): Promise<VaultFile[]> {
    try {
      const response = await apiClient.get<ApiResponse<VaultFile[]>>(
        `${this.baseEndpointFolder}/all`
      );
      return response.data.data || [];
    } catch (error: any) {
      console.error(`[VaultService] Error listing all items:`, error);
      throw error;
    }
  }

  /**
   * Create a new folder (memory)
   * @param params - Folder creation parameters
   * @returns Promise with created folder
   */
  async createFolder(params: {
    name: string;
    parentId?: string | null;
    title?: string;
    familyMember?: string;
    eventType?: string;
    tags?: string[];
    eventDescription?: string;
    eventTime?: string;
  }): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.post<ApiResponse<VaultFile>>(
        `${this.baseEndpointFolder}/create`,
        {
          name: params.name,
          parentId: params.parentId || null,
          title: params.title,
          familyMember: params.familyMember,
          eventType: params.eventType,
          tags: params.tags || [],
          eventDescription: params.eventDescription,
          eventTime: params.eventTime,
        }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error creating folder:`, error);
      throw error;
    }
  }

  /**
   * Update folder metadata
   * @param folderId - The ID of the folder
   * @param metadata - Metadata to update
   * @returns Promise with updated folder
   */
  async updateFolderMetadata(folderId: string, metadata: {
    title?: string;
    name?: string;
    familyMember?: string;
    eventType?: string;
    tags?: string[];
    eventDescription?: string;
    eventTime?: string;
  }): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.patch<ApiResponse<VaultFile>>(
        `${this.baseEndpointFolder}/${folderId}/update`,
        metadata
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error updating folder metadata:`, error);
      throw error;
    }
  }

  /**
   * Rename a file
   * @param fileId - The ID of the file
   * @param newName - New name
   * @returns Promise with updated file
   */
  async renameFile(fileId: string, newName: string): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.patch<ApiResponse<VaultFile>>(
        `${this.baseEndpoint}/${fileId}/rename`,
        { name: newName }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error renaming file:`, error);
      throw error;
    }
  }

  /**
   * Rename a folder
   * @param folderId - The ID of the folder
   * @param newName - New name
   * @returns Promise with updated folder
   */
  async renameFolder(folderId: string, newName: string): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.patch<ApiResponse<VaultFile>>(
        `${this.baseEndpointFolder}/${folderId}/rename`,
        { name: newName }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error renaming folder:`, error);
      throw error;
    }
  }

  /**
   * Rename a file or folder (generic method)
   * @param itemId - The ID of the item
   * @param newName - New name
   * @param itemType - The type of item (FILE or FOLDER)
   * @returns Promise with updated item
   */
  async renameItem(itemId: string, newName: string, itemType: ItemType = ItemType.FILE): Promise<ApiResponse<VaultFile>> {
    if (itemType === ItemType.FOLDER) {
      return this.renameFolder(itemId, newName);
    } else {
      return this.renameFile(itemId, newName);
    }
  }

  /**
   * Move file to trash
   * @param fileId - The ID of the file
   * @returns Promise with updated file
   */
  async moveFileToTrash(fileId: string): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.post<ApiResponse<VaultFile>>(
        `${this.baseEndpoint}/${fileId}/trash`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error moving file to trash:`, error);
      throw error;
    }
  }

  /**
   * Move folder to trash
   * @param folderId - The ID of the folder
   * @returns Promise with updated folder
   */
  async moveFolderToTrash(folderId: string): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.post<ApiResponse<VaultFile>>(
        `${this.baseEndpointFolder}/${folderId}/trash`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error moving folder to trash:`, error);
      throw error;
    }
  }

  /**
   * Move file/folder to trash (generic method)
   * @param itemId - The ID of the item
   * @param itemType - The type of item (FILE or FOLDER)
   * @returns Promise with updated item
   */
  async moveToTrash(itemId: string, itemType: ItemType = ItemType.FILE): Promise<ApiResponse<VaultFile>> {
    if (itemType === ItemType.FOLDER) {
      return this.moveFolderToTrash(itemId);
    } else {
      return this.moveFileToTrash(itemId);
    }
  }

  /**
   * Get storage information
   * @returns Promise with storage info
   */
  async getStorageInfo(): Promise<ApiResponse<StorageInfo>> {
    try {
      const response = await apiClient.get<ApiResponse<StorageInfo>>(
        `${this.baseEndpoint}/storage`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching storage info:`, error);
      throw error;
    }
  }

  /**
   * Get CDN download URL for a file
   * @param fileId - The ID of the file
   * @param expirationMinutes - Expiration time in minutes (default: 60, currently ignored for unsigned URLs)
   * @returns Promise with CDN URL information
   */
  async getCdnDownloadUrl(fileId: string, expirationMinutes: number = 30): Promise<ApiResponse<{
    url: string;
    expiresAt: string | null;
    fileName: string;
    contentType: string;
    sizeBytes: number;
  }>> {
    try {
      const response = await apiClient.get<ApiResponse<{
        url: string;
        expiresAt: string | null;
        fileName: string;
        contentType: string;
        sizeBytes: number;
      }>>(`${this.baseEndpoint}/${fileId}/download/url?expirationMinutes=${expirationMinutes}`);
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching CDN download URL for file ${fileId}:`, error);
      throw error;
    }
  }

  async downloadFile(fileId: string): Promise<Blob> {
    try {
      const response = await apiClient.get(`${this.baseEndpoint}/${fileId}/download`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error downloading file ${fileId}:`, error);
      throw error;
    }
  }

  /**
   * Share file/folder with users
   * @param itemId - The ID of the item
   * @param shareSettings - Share settings
   * @returns Promise
   */
  async shareItem(itemId: string, shareSettings: ShareSettings): Promise<ApiResponse<VaultFile>> {
    try {
      const response = await apiClient.post<ApiResponse<VaultFile>>(
        `${this.baseEndpoint}/${itemId}/share`,
        shareSettings
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error sharing item:`, error);
      throw error;
    }
  }

  /**
   * Share a vault item with multiple users using heritage-users
   * @param itemId - The ID of the vault item to share
   * @param sharedWithUserIds - Array of user IDs to share with
   * @param expiresAt - Expiration date (ISO string) or null for unlimited
   * @returns Promise with array of share records
   */
  async shareWithUsers(
    itemId: string,
    sharedWithUserIds: string[],
    expiresAt: string | null
  ): Promise<ApiResponse<ShareRecord[]>> {
    try {
      const response = await apiClient.post<ApiResponse<ShareRecord[]>>(
        `${this.baseEndpointShared}`,
        { itemId, sharedWithUserIds, expiresAt }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error sharing with users:`, error);
      throw error;
    }
  }

  /**
   * Get files shared with current user
   * @returns Promise with array of shared files
   */
  async getSharedWithMe(): Promise<ApiResponse<VaultFile[]>> {
    try {
      const response = await apiClient.get<ApiResponse<VaultFile[]>>(
        `${this.baseEndpointShared}/shared-to-me`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching shared files:`, error);
      throw error;
    }
  }

  /**
   * Get files shared by current user
   * @returns Promise with array of shared files
   */
  async getSharedByMe(): Promise<ApiResponse<VaultFile[]>> {
    try {
      const response = await apiClient.get<ApiResponse<VaultFile[]>>(
        `${this.baseEndpointShared}/shared-by-me`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching shared files:`, error);
      throw error;
    }
  }

  /**
   * Get share records shared with current user (returns ShareRecord with full details)
   * @returns Promise with array of share records
   */
  async getShareRecordsWithMe(): Promise<ApiResponse<ShareRecord[]>> {
    try {
      const response = await apiClient.get<ApiResponse<ShareRecord[]>>(
        `${this.baseEndpointShared}/shared-to-me`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching share records:`, error);
      throw error;
    }
  }

  /**
   * Get share records shared by current user (returns ShareRecord with full details)
   * @returns Promise with array of share records
   */
  async getShareRecordsByMe(): Promise<ApiResponse<ShareRecord[]>> {
    try {
      const response = await apiClient.get<ApiResponse<ShareRecord[]>>(
        `${this.baseEndpointShared}/shared-by-me`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching share records:`, error);
      throw error;
    }
  }

  /**
   * Get all shares for a specific item
   * @param itemId - The ID of the item
   * @returns Promise with array of share records
   */
  async getSharesForItem(itemId: string): Promise<ApiResponse<ShareRecord[]>> {
    try {
      const response = await apiClient.get<ApiResponse<ShareRecord[]>>(
        `${this.baseEndpointShared}/items/${itemId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching shares for item:`, error);
      throw error;
    }
  }

  /**
   * Update share expiration
   * @param shareId - The ID of the share record
   * @param expiresAt - New expiration date (ISO string) or null for unlimited
   * @returns Promise with updated share record
   */
  async updateShareExpiration(shareId: string, expiresAt: string | null): Promise<ApiResponse<ShareRecord>> {
    try {
      const response = await apiClient.patch<ApiResponse<ShareRecord>>(
        `${this.baseEndpointShared}/${shareId}`,
        { expiresAt }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error updating share expiration:`, error);
      throw error;
    }
  }

  /**
   * Revoke share by share ID
   * @param shareId - The ID of the share record to revoke
   * @returns Promise
   */
  async revokeShare(shareId: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(
        `${this.baseEndpointShared}/${shareId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error revoking share:`, error);
      throw error;
    }
  }

  /**
   * Revoke share for a specific user from an item
   * @param itemId - The ID of the item
   * @param userId - The user ID to revoke access from
   * @returns Promise
   */
  async revokeShareByUser(itemId: string, userId: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(
        `${this.baseEndpointShared}/${itemId}/users/${userId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error revoking share by user:`, error);
      throw error;
    }
  }

  /**
   * Revoke all shares for an item
   * @param itemId - The ID of the item
   * @returns Promise
   */
  async revokeAllShares(itemId: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(
        `${this.baseEndpointShared}/items/${itemId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error revoking all shares:`, error);
      throw error;
    }
  }

  /**
   * Generate shareable link for item
   * @param itemId - The ID of the item
   * @param permission - Link permission level
   * @returns Promise with shareable link
   */
  async generateShareLink(itemId: string, permission: Permission = Permission.VIEW): Promise<ApiResponse<{ link: string }>> {
    try {
      const response = await apiClient.post<ApiResponse<{ link: string }>>(
        `${this.baseEndpoint}/${itemId}/share-link`,
        { permission }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error generating share link:`, error);
      throw error;
    }
  }

  /**
   * Get all collections for the current user
   * @returns Promise with array of collections
   */
  async getCollections(): Promise<ApiResponse<Collection[]>> {
    try {
      const response = await apiClient.get<ApiResponse<Collection[]>>(
        'vault/vault/api/v1/collections'
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching collections:`, error);
      throw error;
    }
  }

  /**
   * Create a new collection
   * @param name - Collection name
   * @returns Promise with created collection
   */
  async createCollection(name: string): Promise<ApiResponse<Collection>> {
    try {
      const response = await apiClient.post<ApiResponse<Collection>>(
        'vault/vault/api/v1/collections',
        { name }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error creating collection:`, error);
      throw error;
    }
  }

  /**
   * Rename a collection
   * @param id - Collection ID
   * @param newName - New collection name
   * @returns Promise with updated collection
   */
  async renameCollection(id: string, newName: string): Promise<ApiResponse<Collection>> {
    try {
      const response = await apiClient.patch<ApiResponse<Collection>>(
        `vault/vault/api/v1/collections/${id}`,
        { name: newName }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error renaming collection:`, error);
      throw error;
    }
  }

  /**
   * Delete a collection
   * @param id - Collection ID
   * @returns Promise with void
   */
  async deleteCollection(id: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(
        `vault/vault/api/v1/collections/${id}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error deleting collection:`, error);
      throw error;
    }
  }

  /**
   * Get folders with cover images for memory autocomplete
   * @returns Promise with array of folders with cover images
   */
  async getFoldersWithCovers(): Promise<ApiResponse<Array<{
    id: string;
    parentId: string | null;
    itemType: string;
    name: string;
    coverImageIdOne?: string;
    coverImageIdTwo?: string;
    totalCount: number;
  }>>> {
    try {
      const response = await apiClient.get<ApiResponse<Array<{
        id: string;
        parentId: string | null;
        itemType: string;
        name: string;
        coverImageIdOne?: string;
        coverImageIdTwo?: string;
        totalCount: number;
      }>>>(`${this.baseEndpointFolder}/contents-with-covers`);
      return response.data;
    } catch (error: any) {
      throw error;
    }
  }

  /**
   * Get timeline data with memories grouped by period
   * @param groupBy - Grouping type: "year", "month", or "day" (default: "month")
   * @param limit - Number of memories per group: -1 (all), 0 (10 random), N (N memories)
   * @returns Promise with timeline data
   */
  async getTimeline(groupBy: 'year' | 'month' | 'day' = 'month', limit: number = -1): Promise<ApiResponse<Array<{
    period: string;
    year: number;
    month: number | null;
    day?: number | null;
    memories: Array<{
      id: string;
      name: string;
      title: string;
      eventDescription: string;
      eventTime: string;
      familyMember: string;
      eventType: string;
      tags: string[];
      coverImageIdOne?: string;
      coverImageIdTwo?: string;
      mediaCount: number;
      media: Array<{
        id: string;
        name: string;
        fileType: string;
        mimeType: string;
        sizeBytes: number;
        createdAt: string;
        updatedAt: string;
      }>;
    }>;
  }>>> {
    try {
      // Build URL with query parameters
      const params = new URLSearchParams();
      if (groupBy) params.append('groupBy', groupBy);
      if (limit !== -1) params.append('limit', limit.toString());

      const url = `vault/vault/api/v1/timeline${params.toString() ? '?' + params.toString() : ''}`;

      const response = await apiClient.get<ApiResponse<Array<{
        period: string;
        year: number;
        month: number | null;
        day?: number | null;
        memories: Array<{
          id: string;
          name: string;
          title: string;
          eventDescription: string;
          eventTime: string;
          familyMember: string;
          eventType: string;
          tags: string[];
          coverImageIdOne?: string;
          coverImageIdTwo?: string;
          mediaCount: number;
          media: Array<{
            id: string;
            name: string;
            fileType: string;
            mimeType: string;
            sizeBytes: number;
            createdAt: string;
            updatedAt: string;
          }>;
        }>;
      }>>>(url);
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching timeline:`, error);
      throw error;
    }
  }

  /**
   * Get available years that have memories
   * @returns Promise with array of years
   */
  async getTimelineYears(): Promise<ApiResponse<number[]>> {
    try {
      // Call timeline endpoint with groupBy=year to get all years
      const response = await apiClient.get<ApiResponse<Array<{
        period: string;
        year: number;
        month: number | null;
        day?: number | null;
        memories: any[];
      }>>>('vault/vault/api/v1/timeline?groupBy=year&limit=-1');

      // Extract unique years from the timeline data
      if (response.success && response.data) {
        const years = [...new Set(response.data.map(item => item.year))].sort((a, b) => (b as number) - (a as number));
        return {
          success: true,
          data: years,
          timestamp: response.timestamp || new Date().toISOString(),
          message: response.message || 'Years fetched successfully'
        } as ApiResponse<number[]>;
      }

      return {
        success: false,
        data: [],
        timestamp: new Date().toISOString(),
        message: 'No timeline data available'
      } as ApiResponse<number[]>;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching timeline years:`, error);
      throw error;
    }
  }

  /**
   * Lookup heritage users for tagging. Supports search and pagination.
   * @param search - Search term to filter users by name or email
   * @param page - Page number (0-based)
   * @param size - Page size
   * @returns Promise with paginated list of heritage users
   */
  async lookupHeritageUsers(search?: string, page: number = 0, size: number = 20): Promise<ApiResponse<Array<{
    id: string;
    name: string;
    email: string;
  }>>> {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      params.append('page', page.toString());
      params.append('size', size.toString());

      const response = await apiClient.get<any>(
        `config/config/heritage-users/lookup?${params.toString()}`
      );
      // Heritage-users API returns { status: "SUCCESS", data: [...] }
      // instead of { success: true, data: [...] }, so we normalize the shape
      return {
        success: response.success || response.data?.status === 'SUCCESS',
        data: response.data?.data || [],
        timestamp: response.data?.timestamp || new Date().toISOString(),
        message: response.data?.message,
      };
    } catch (error: any) {
      console.error(`[VaultService] Error looking up heritage users:`, error);
      throw error;
    }
  }

  /**
   * Fetch heritage users by their IDs.
   * Uses the lookup endpoint with userIds parameter.
   * @param userIds - Array of user IDs to fetch
   * @returns Promise with array of TaggedUser objects
   */
  async getUsersByIds(userIds: string[]): Promise<ApiResponse<TaggedUser[]>> {
    if (!userIds || userIds.length === 0) {
      return {
        success: true,
        data: [],
        timestamp: new Date().toISOString(),
      };
    }

    try {
      const params = new URLSearchParams();
      // Pass user IDs as comma-separated list
      params.append('userIds', userIds.join(','));
      params.append('size', userIds.length.toString());

      const response = await apiClient.get<any>(
        `config/config/heritage-users/lookup?${params.toString()}`
      );

      const users = response.data?.data || [];

      // Map to TaggedUser format
      const taggedUsers: TaggedUser[] = users.map((user: { id: string; name: string; email: string }) => ({
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
      }));

      return {
        success: response.success || response.data?.status === 'SUCCESS',
        data: taggedUsers,
        timestamp: response.data?.timestamp || new Date().toISOString(),
        message: response.data?.message,
      };
    } catch (error: any) {
      console.error(`[VaultService] Error fetching users by IDs:`, error);
      // Return empty array on error rather than throwing
      return {
        success: false,
        data: [],
        timestamp: new Date().toISOString(),
        message: error?.message || 'Failed to fetch users',
      };
    }
  }

  /**
   * Tag a vault item to one or more users, granting them permanent VIEW access.
   * Only the item owner can create tags. Self-tagging is ignored. Duplicate tags are skipped.
   * @param itemId - The ID of the vault item (folder/file) to tag
   * @param taggedUserIds - Array of user IDs to tag
   * @returns Promise with created tag records
   */
  async tagItem(itemId: string, taggedUserIds: string[]): Promise<ApiResponse<any>> {
    try {
      const response = await apiClient.post<ApiResponse<any>>(
        'vault/vault/api/v1/tags',
        { itemId, taggedUserIds }
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error tagging item:`, error);
      throw error;
    }
  }

  /**
   * Get items tagged to the current user (others tagged me)
   * @returns Promise with array of tag records
   */
  async getTaggedToMe(): Promise<ApiResponse<TagRecord[]>> {
    try {
      const response = await apiClient.get<ApiResponse<TagRecord[]>>(
        'vault/vault/api/v1/tags/tagged-to-me'
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching tagged-to-me:`, error);
      throw error;
    }
  }

  /**
   * Get items tagged by the current user (I tagged others)
   * @returns Promise with array of tag records
   */
  async getTaggedByMe(): Promise<ApiResponse<TagRecord[]>> {
    try {
      const response = await apiClient.get<ApiResponse<TagRecord[]>>(
        'vault/vault/api/v1/tags/tagged-by-me'
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching tagged-by-me:`, error);
      throw error;
    }
  }

  /**
   * Get all tags for a specific item
   * @param itemId - The ID of the item
   * @returns Promise with array of tag records
   */
  async getTagsForItem(itemId: string): Promise<ApiResponse<TagRecord[]>> {
    try {
      const response = await apiClient.get<ApiResponse<TagRecord[]>>(
        `vault/vault/api/v1/tags/items/${itemId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error fetching tags for item:`, error);
      throw error;
    }
  }

  /**
   * Remove a specific user's tag from an item
   * @param itemId - The ID of the item
   * @param userId - The user ID to remove tag for
   * @returns Promise
   */
  async removeTag(itemId: string, userId: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(
        `vault/vault/api/v1/tags/${itemId}/users/${userId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error removing tag:`, error);
      throw error;
    }
  }

  /**
   * Remove all tags from an item
   * @param itemId - The ID of the item
   * @returns Promise
   */
  async removeAllTags(itemId: string): Promise<ApiResponse<void>> {
    try {
      const response = await apiClient.delete<ApiResponse<void>>(
        `vault/vault/api/v1/tags/${itemId}`
      );
      return response.data;
    } catch (error: any) {
      console.error(`[VaultService] Error removing all tags:`, error);
      throw error;
    }
  }

  /**
   * Map file type from tab name
   * @param tabName - The tab name (photos, videos, audio, documents, etc.)
   * @returns FileType enum value
   */
  mapTabToFileType(tabName: string): FileType {
    const mapping: Record<string, FileType> = {
      all: FileType.ALL,
      photos: FileType.IMAGE,
      videos: FileType.VIDEO,
      audios: FileType.AUDIO,
      documents: FileType.DOCUMENT,
    };
    return mapping[tabName] || FileType.ALL;
  }
}

export default new VaultService();
