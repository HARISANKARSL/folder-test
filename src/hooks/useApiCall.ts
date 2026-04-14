import { useState, useCallback } from 'react';
import { isApiError, handleApiError, getErrorMessage, ApiErrorResponse } from '@/utils/apiErrorHandler';
import { toast } from '@/hooks/use-toast';

interface UseApiCallOptions {
  showToast?: boolean;
  successMessage?: string;
  errorMessage?: string;
}

interface UseApiCallState<T> {
  data: T | null;
  isLoading: boolean;
  error: ApiErrorResponse | null;
  isServerDown: boolean;
}

export const useApiCall = <T = any>(options?: UseApiCallOptions) => {
  const [state, setState] = useState<UseApiCallState<T>>({
    data: null,
    isLoading: false,
    error: null,
    isServerDown: false,
  });

  const execute = useCallback(
    async (apiCall: () => Promise<any>): Promise<T | null> => {
      setState(prev => ({ ...prev, isLoading: true, error: null, isServerDown: false }));

      try {
        const response = await apiCall();

        if (isApiError(response)) {
          const isDown = response.isServerDown || response.status === 503;

          setState({
            data: null,
            isLoading: false,
            error: response,
            isServerDown: isDown,
          });

          if (options?.showToast !== false) {
            handleApiError(response, {
              showToast: true,
              customMessage: options?.errorMessage,
            });
          }

          return null;
        }

        setState({
          data: response.data,
          isLoading: false,
          error: null,
          isServerDown: false,
        });

        if (options?.successMessage) {
          toast({
            title: 'Success',
            description: options.successMessage,
          });
        }

        return response.data;
      } catch (error: any) {
        const isDown = !navigator.onLine || error.code === 'ECONNREFUSED';
        const errorResponse: ApiErrorResponse = {
          success: false,
          status: error.status || 500,
          message: getErrorMessage(error),
          isServerDown: isDown,
        };

        setState({
          data: null,
          isLoading: false,
          error: errorResponse,
          isServerDown: isDown,
        });

        if (options?.showToast !== false) {
          handleApiError(errorResponse, {
            showToast: true,
            customMessage: options?.errorMessage,
          });
        }

        return null;
      }
    },
    [options]
  );

  const reset = useCallback(() => {
    setState({
      data: null,
      isLoading: false,
      error: null,
      isServerDown: false,
    });
  }, []);

  return {
    ...state,
    execute,
    reset,
  };
};

export default useApiCall;
