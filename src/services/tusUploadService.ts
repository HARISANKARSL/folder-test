import * as tus from 'tus-js-client';
import { getToken } from '@/services/keycloak';

// TUS endpoint from environment variable
const TUS_ENDPOINT = import.meta.env.VITE_TUS_ENDPOINT;

if (!TUS_ENDPOINT) {
  console.error('[TUS] VITE_TUS_ENDPOINT is not defined. Check your .env file.');
}

// Upload configuration interface
export interface TUSUploadConfig {
  file: File;
  metadata: {
    filename: string;
    filetype: string;
    feature?: string; // Feature identifier (e.g., 'vault', 'bahi')
    eventDescription?: string;
    eventTime?: string;
    [key: string]: string | undefined;
  };
  onProgress?: (bytesUploaded: number, bytesTotal: number) => void;
  onSuccess?: (uploadUrl: string) => void;
  onError?: (error: Error | tus.DetailedError) => void;
}

// Upload state interface
export interface UploadState {
  file: File | null;
  upload: tus.Upload | null;
  progress: number;
  isUploading: boolean;
  isPaused: boolean;
  error: string | null;
  uploadUrl: string | null;
  success: boolean;
}

export function normalizeEndpoint(endpoint: string): string {
  return endpoint.endsWith('/') ? endpoint : `${endpoint}/`;
}

export function normalizeUploadUrl(url: string | null, endpoint: string): string | null {
  if (!url) return null;

  try {
    const urlObj = new URL(url);
    const endpointObj = new URL(endpoint);

    if (endpointObj.protocol === 'https:' && urlObj.protocol === 'http:') {
      urlObj.protocol = 'https:';
    }

    if (urlObj.pathname) {
      const pathSegments = urlObj.pathname.split('/').filter(Boolean);
      const uploadId = pathSegments[pathSegments.length - 1];

      if (uploadId && !urlObj.pathname.startsWith('/files/files/vaultrawfile/')) {
        urlObj.pathname = `/files/files/vaultrawfile/${uploadId}`;
      }
    }

    return urlObj.toString();
  } catch (error) {
    console.error('[TUS] Error normalizing URL:', error);
    return url;
  }
}

export async function createTUSUpload(config: TUSUploadConfig): Promise<tus.Upload> {
  const token = getToken();
  const normalizedEndpoint = normalizeEndpoint(TUS_ENDPOINT);

  const upload = new tus.Upload(config.file, {
    endpoint: normalizedEndpoint,
    retryDelays: [0, 1000, 3000, 5000],
    chunkSize: 1024 * 1024,
    metadata: config.metadata,
    headers: {
      Authorization: `Bearer ${token}`,
    },
    onError: (error) => {
      console.error('[TUS] Upload failed:', error);

      if (error.message && error.message.includes('CORS')) {
        console.error('[TUS] CORS error detected. Check server configuration.');
      }

      if (config.onError) {
        config.onError(error);
      }
    },
    onProgress: (bytesUploaded, bytesTotal) => {
      if (config.onProgress) {
        config.onProgress(bytesUploaded, bytesTotal);
      }
    },
    onSuccess: () => {
      const uploadUrl = upload.url;
      if (config.onSuccess && uploadUrl) {
        const normalizedUrl = normalizeUploadUrl(uploadUrl, normalizedEndpoint);
        config.onSuccess(normalizedUrl || uploadUrl);
      }
    },
    onChunkComplete: (chunkSize, bytesAccepted, bytesTotal) => {},
    onBeforeRequest: (req) => {
      if (upload.url) {
        const normalized = normalizeUploadUrl(upload.url, normalizedEndpoint);
        if (normalized && normalized !== upload.url) {
          upload.url = normalized;
        }
      }
    },
    onAfterResponse: (req, res) => {
      const locationHeader = res.getHeader('Location');
      if (locationHeader) {
        const normalized = normalizeUploadUrl(locationHeader, normalizedEndpoint);
        if (normalized) {
          upload.url = normalized;
        }
      }
    },
  });

  return upload;
}

export async function resumeTUSUpload(
  config: TUSUploadConfig & { uploadUrl: string }
): Promise<tus.Upload> {
  const token = getToken();
  const normalizedEndpoint = normalizeEndpoint(TUS_ENDPOINT);
  const normalizedUploadUrl = normalizeUploadUrl(config.uploadUrl, normalizedEndpoint);

  const upload = new tus.Upload(config.file, {
    endpoint: normalizedEndpoint,
    uploadUrl: normalizedUploadUrl || config.uploadUrl,
    retryDelays: [0, 1000, 3000, 5000],
    chunkSize: 1024 * 1024,
    metadata: config.metadata,
    headers: {
      Authorization: `Bearer ${token}`,
    },
    onError: config.onError,
    onProgress: config.onProgress,
    onSuccess: () => {
      if (config.onSuccess && upload.url) {
        const normalized = normalizeUploadUrl(upload.url, normalizedEndpoint);
        config.onSuccess(normalized || upload.url);
      }
    },
    onChunkComplete: (chunkSize, bytesAccepted, bytesTotal) => {},
  });

  return upload;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

export function getFileTypeCategory(mimeType: string): 'IMAGE' | 'VIDEO' | 'AUDIO' | 'DOCUMENT' {
  if (mimeType.startsWith('image/')) return 'IMAGE';
  if (mimeType.startsWith('video/')) return 'VIDEO';
  if (mimeType.startsWith('audio/')) return 'AUDIO';
  return 'DOCUMENT';
}

export const clearAllTUSData = (): void => {
  const keysToRemove: string[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('tus::')) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
  });

  console.log(`[TUS Cleanup] Removed ${keysToRemove.length} TUS session entries from localStorage`);
};

export const removeTUSUploadSession = (uploadUrl: string): void => {
  if (!uploadUrl) return;

  const keysToRemove: string[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('tus::') && key.includes(uploadUrl)) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
  });

  if (keysToRemove.length > 0) {
    console.log(`[TUS Cleanup] Removed ${keysToRemove.length} session(s) for upload: ${uploadUrl.substring(0, 50)}...`);
  }
};

export const getTUSStorageUsage = (): { count: number; sizeBytes: number; keys: string[] } => {
  const tusKeys: string[] = [];
  let totalSize = 0;

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('tus::')) {
      tusKeys.push(key);
      const value = localStorage.getItem(key);
      if (value) {
        totalSize += (key.length + value.length) * 2;
      }
    }
  }

  return {
    count: tusKeys.length,
    sizeBytes: totalSize,
    keys: tusKeys
  };
};

export default {
  createTUSUpload,
  resumeTUSUpload,
  formatFileSize,
  getFileTypeCategory,
  normalizeEndpoint,
  normalizeUploadUrl,
  clearAllTUSData,
  removeTUSUploadSession,
  getTUSStorageUsage,
};
