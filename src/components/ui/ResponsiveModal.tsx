import React from 'react';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog';

interface ResponsiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  variant?: 'default' | 'mobile-first' | 'stepped';
}

export const ResponsiveModal = ({ 
  isOpen,
  onClose,
  title,
  description,
  children,
  className,
  size = 'md',
  variant = 'default'
}: ResponsiveModalProps) => {
  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-2xl",
    lg: "max-w-4xl", 
    xl: "max-w-6xl",
    full: "max-w-[95vw]"
  };

  const variantClasses = {
    default: "max-h-[90vh] overflow-y-auto",
    'mobile-first': "h-full sm:h-auto sm:max-h-[90vh] sm:rounded-lg overflow-y-auto",
    stepped: "max-h-[95vh] overflow-hidden flex flex-col"
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className={cn(
        "w-full p-4 sm:p-6",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}>
        {(title || description) && (
          <DialogHeader className="pb-4">
            {title && <DialogTitle className="text-lg sm:text-xl lg:text-2xl">{title}</DialogTitle>}
            {description && <DialogDescription className="text-sm sm:text-base">{description}</DialogDescription>}
          </DialogHeader>
        )}
        <div className={variant === 'stepped' ? 'flex-1 overflow-y-auto' : ''}>
          {children}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ResponsiveModal;