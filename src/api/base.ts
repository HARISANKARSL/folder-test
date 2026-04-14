// base.ts
import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { STORAGE_KEYS } from "@/contexts/AuthContext"; // Import the missing constant
import { toast } from "@/hooks/use-toast"; // Adjust import as needed
import { logout as keycloakLogout, getToken as getKeycloakToken } from "@/services/keycloak"; // Keycloak logout and token

// Unified API response interface
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  status: number;
  success: boolean;
  error?: any;
}

// Custom API error
export class ApiError extends Error {
  code: number;
  constructor(message: string, code: number) {
    super(message);
    this.code = code;
  }
}

// API Configuration
export const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || "https://api.com",
  timeout: 10000,
};

// Axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
});

// Refresh handling
let isRefreshing = false;
let failedQueue: { resolve: (token?: string) => void; reject: (err: any) => void }[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token || undefined);
  });
  failedQueue = [];
};

// REQUEST interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Check localStorage first, then sessionStorage, then Keycloak for the token
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN) || sessionStorage.getItem(STORAGE_KEYS.TOKEN) || getKeycloakToken();
    if (token && !config.headers["Authorization"]) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE interceptor
apiClient.interceptors.response.use(
  (response) => {
    return {
      success: true,
      status: response.status,
      ...response.data, 
      data: response.data,
      message: response.data?.message || "OK",
      errorMessage: response.data?.errorMessage,
      error: response.data?.error,
    };
  },
  async (error: AxiosError) => {
    const originalRequest = error.config;
    // Check for expired/invalid access token
    if (
      error.response?.status === 401 &&
      error.response?.data &&
      (error.response.data.errorMessage === "Invalid or expired JWT token" ||
        error.response.data.message === "Invalid or expired JWT token") &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } else {
        // Session expired - clear all auth data and logout via Keycloak
        await keycloakLogout(); // CRITICAL FIX: Add await

        toast({
          title: "Session Expired",
          description: "Your session has expired. Please login again.",
          variant: "destructive",
        });

        return Promise.resolve({
          success: false,
          status: 401,
          errorMessage: "Invalid or expired refresh token. Please login again to get a new session.",
          data: null,
        });
      }
    }
    // Handle server connection errors and specific 500 errors
    if (error.response?.data) {
      // Check for server connection issues
      const isConnectionError =
        error.response.status === 500 &&
        (error.response.data.message?.includes('Connection refused') ||
         error.response.data.message?.includes('finishConnect(..) failed'));

      const userFriendlyMessage = isConnectionError
        ? 'The server is currently unavailable. Please try again later or contact support if the problem persists.'
        : error.response.data?.errorMessage ||
          error.response.data?.message ||
          (error.response.data?.error && error.response.data?.error.message) ||
          error.message;

      return Promise.resolve({
        success: false,
        status: error.response.status,
        ...error.response.data,
        data: error.response.data,
        message: userFriendlyMessage,
        originalMessage: error.response.data?.message, // Keep original for debugging
        errorMessage: error.response.data?.errorMessage,
        error: error.response.data?.error,
        isServerDown: isConnectionError,
      });
    }

    // Handle network errors (no response)
    if (error.code === 'ECONNREFUSED' || error.code === 'NETWORK_ERROR' || !error.response) {
      return Promise.resolve({
        success: false,
        status: 503,
        errorCode: 'NETWORK_ERROR',
        message: 'Unable to connect to the server. Please check your internet connection and try again.',
        data: null,
        isServerDown: true,
      });
    }

    return Promise.resolve({
      success: false,
      status: error.response?.status || 500,
      errorCode: 'SYS_001',
      message: error.message || 'An unexpected error occurred.',
      data: null,
    });
  }
);

const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN) || sessionStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  if (!refreshToken) return null;
  try {
    const response = await axios.post(`${API_CONFIG.baseURL}/api/v1/auth/refresh`, { refreshToken });
    // If refresh fails, response will have success: false or refreshToken: null
    if (
      response.data &&
      response.data.accessToken 
    ) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, response.data.accessToken);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.data.refreshToken);
      return response.data.accessToken;
    }
    // If refreshToken is null, treat as expired
    return null;
  } catch (error: any) {
    return null;
  }
};
