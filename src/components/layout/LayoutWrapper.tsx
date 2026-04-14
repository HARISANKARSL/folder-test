import React from 'react';
import { cn } from '@/lib/utils';

interface LayoutWrapperProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'centered' | 'full' | 'modal';
}

export const LayoutWrapper = ({ 
  children, 
  className, 
  variant = 'default' 
}: LayoutWrapperProps) => {
  const variants = {
    default: "min-h-screen w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8",
    centered: "min-h-screen w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center",
    full: "min-h-screen w-full px-4 sm:px-6 lg:px-8",
    modal: "w-full max-w-[90vw] mx-auto p-4 sm:p-6"
  };

  return (
    <main className={cn(variants[variant], className)}>
      {children}
    </main>
  );
};

export default LayoutWrapper;