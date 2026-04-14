import { toast } from '@/hooks/use-toast';

export interface ApiErrorResponse {
  success: false;
  status: number;
  message: string;
  errorMessage?: string;
  errorCode?: string;
  isServerDown?: boolean;
  data?: any;
}

export interface ApiSuccessResponse<T> {
  success: true;
  status: number;
  message?: string;
  data: T;
}

export type ApiResult<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export const isApiError = (response: any): response is ApiErrorResponse => {
  return response && response.success === false;
};

export const isServerDown = (response: any): boolean => {
  if (!response) return true;
  return response.isServerDown === true ||
         response.status === 503 ||
         (response.status === 500 && response.message?.includes('unavailable'));
};

export const getErrorMessage = (error: any): string => {
  if (!error) return 'An unexpected error occurred';

  if (typeof error === 'string') return error;

  if (error.message) return error.message;
  if (error.errorMessage) return error.errorMessage;
  if (error.error?.message) return error.error.message;

  switch (error.status) {
    case 400:
      return 'Invalid request. Please check your input.';
    case 401:
      return 'Session expired. Please login again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 500:
      return 'Server error. Please try again later.';
    case 502:
    case 503:
    case 504:
      return 'Service temporarily unavailable. Please try again later.';
    default:
      return 'An unexpected error occurred. Please try again.';
  }
};

export const handleApiError = (
  response: ApiErrorResponse,
  options?: {
    showToast?: boolean;
    customMessage?: string;
    onServerDown?: () => void;
  }
) => {
  const { showToast = true, customMessage, onServerDown } = options || {};

  if (isServerDown(response)) {
    if (onServerDown) {
      onServerDown();
    }

    if (showToast) {
      toast({
        title: 'Server Unavailable',
        description: customMessage || 'The server is currently unavailable. Please try again later.',
        variant: 'destructive',
      });
    }
    return;
  }

  if (showToast) {
    const message = customMessage || getErrorMessage(response);
    toast({
      title: 'Error',
      description: message,
      variant: 'destructive',
    });
  }
};

export const withErrorHandling = async <T>(
  apiCall: () => Promise<ApiResult<T>>,
  options?: {
    showToast?: boolean;
    loadingMessage?: string;
    successMessage?: string;
    errorMessage?: string;
    onServerDown?: () => void;
  }
): Promise<{ data: T | null; error: ApiErrorResponse | null }> => {
  try {
    const response = await apiCall();

    if (isApiError(response)) {
      handleApiError(response, {
        showToast: options?.showToast ?? true,
        customMessage: options?.errorMessage,
        onServerDown: options?.onServerDown,
      });
      return { data: null, error: response };
    }

    if (options?.successMessage) {
      toast({
        title: 'Success',
        description: options.successMessage,
      });
    }

    return { data: response.data, error: null };
  } catch (error: any) {
    const errorResponse: ApiErrorResponse = {
      success: false,
      status: error.status || 500,
      message: getErrorMessage(error),
      isServerDown: !navigator.onLine || error.code === 'ECONNREFUSED',
    };

    handleApiError(errorResponse, {
      showToast: options?.showToast ?? true,
      customMessage: options?.errorMessage,
      onServerDown: options?.onServerDown,
    });

    return { data: null, error: errorResponse };
  }
};

export const checkServerHealth = async (baseUrl: string): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(`${baseUrl}/health`, {
      method: 'GET',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
};
