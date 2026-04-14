/**
 * Toast utility functions
 * Wraps shadcn/ui toast to ensure consistent styling across the app
 */

import { toast } from '@/hooks/use-toast';

type ToastOptions = {
  description?: string;
  duration?: number;
};

/**
 * Show an error toast
 */
export const showErrorToast = (title: string, options?: ToastOptions) => {
  toast({
    title,
    description: options?.description,
    variant: 'destructive',
  });
};

/**
 * Show a success toast
 */
export const showSuccessToast = (title: string, options?: ToastOptions) => {
  toast({
    title,
    description: options?.description,
  });
};

/**
 * Show an info toast
 */
export const showInfoToast = (title: string, options?: ToastOptions) => {
  toast({
    title,
    description: options?.description,
  });
};

/**
 * Show a warning toast
 */
export const showWarningToast = (title: string, options?: ToastOptions) => {
  toast({
    title,
    description: options?.description,
    variant: 'destructive',
  });
};

/**
 * Show a generic toast
 */
export const showToast = (title: string, options?: ToastOptions) => {
  toast({
    title,
    description: options?.description,
  });
};

/**
 * Dismiss all existing toasts - not needed with shadcn toast as it auto-dismisses
 */
export const dismissAllToasts = () => {
  // shadcn toast handles dismiss automatically
};
