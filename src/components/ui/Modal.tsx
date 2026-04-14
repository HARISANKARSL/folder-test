import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { usePortalTheme } from '@/contexts/PortalThemeContext';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalProps {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onClose: (open: boolean) => void;
  className?: string;
}

const Modal: React.FC<ModalProps> = ({ title, children, isOpen, onClose, className }) => {
  const theme = usePortalTheme();

  return (
    <Dialog.Root open={isOpen} onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay 
          className="fixed inset-0 z-40 backdrop-blur-sm animate-in fade-in-0" 
          style={{ backgroundColor: 'var(--modal-overlay)' }}
        />
        <Dialog.Content
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          aria-describedby="modal-content"
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-[95vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg p-6 focus:outline-none animate-in fade-in-0 zoom-in-95 duration-200",
            className
          )}
          style={{ 
            backgroundColor: 'hsl(var(--modal-bg))', 
            color: 'hsl(var(--modal-heading-color))',
            border: `1px solid hsl(var(--modal-border))`,
            boxShadow: 'var(--modal-shadow)'
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <Dialog.Title 
              id="modal-title"
              className="text-xl font-semibold tracking-tight"
              style={{ 
                fontFamily: 'var(--modal-heading-font)',
                fontSize: 'var(--modal-heading-size)',
                fontWeight: 'var(--modal-heading-weight)',
                color: 'hsl(var(--modal-heading-color))'
              }}
            >
              {title}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button 
                className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
                style={{ color: 'hsl(var(--modal-heading-color))' }}
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </button>
            </Dialog.Close>
          </div>
          <div id="modal-content" className="space-y-4">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default Modal;