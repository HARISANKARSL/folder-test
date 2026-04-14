import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Re-export for workspace compatibility
export { clsx, type ClassValue } from "clsx"
export { twMerge } from "tailwind-merge"
