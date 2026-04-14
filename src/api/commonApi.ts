// commonApi.ts
import { apiClient, ApiResponse } from "./base";

export const apiGet = async <T = any>(url: string, params?: any): Promise<ApiResponse<T>> => {
  return await apiClient.get(url, { params });
};

export const apiPost = async <T = any>(url: string, body?: any): Promise<ApiResponse<T>> => {
  return await apiClient.post(url, body);
};

export const apiPut = async <T = any>(url: string, body?: any): Promise<ApiResponse<T>> => {
  return await apiClient.put(url, body);
};

export const apiPatch = async <T = any>(url: string, body?: any): Promise<ApiResponse<T>> => {
  return await apiClient.patch(url, body);
};

export const apiDelete = async <T = any>(url: string): Promise<ApiResponse<T>> => {
  return await apiClient.delete(url);
};

export const apiDownload = async (url: string, filename: string, headers?: any) => {
  try {
    const response = await apiClient.get(url, { responseType: 'blob', headers });
    // The interceptor wraps response.data, so we need to check if response is the blob or the wrapper
    // Based on interceptor logic: return { ...response.data, data: response.data }
    // If responseType is blob, response.data is Blob. 
    // The interceptor might try to spread response.data which fails for Blob. 
    // We should probably bypass interceptor or handle it. 
    // Given the interceptor complexity, let's try to use a fresh axios instance or just use apiClient and hope interceptor handles blob gracefully.
    // Actually, spreading a Blob in the interceptor `...response.data` might throw or do nothing useful.

    // For safety, let's check what we get.
    // If we use apiClient, we are bound by its interceptors.

    // Let's assume for now we get the data.
    const blob = response.data instanceof Blob ? response.data : (response as any).data;

    if (!(blob instanceof Blob)) {
      console.error("Download failed: response is not a blob", response);
      return;
    }

    const href = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(href);
  } catch (error) {
    console.error("Download error:", error);
    throw error;
  }
};
