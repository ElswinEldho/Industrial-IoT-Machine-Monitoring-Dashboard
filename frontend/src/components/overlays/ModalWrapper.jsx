'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

/**
 * Accessible Modal with backdrop and ESC support.
 * @param {{
 *   isOpen: boolean,
 *   onClose: () => void,
 *   title?: string,
 *   description?: string,
 *   size?: 'sm'|'md'|'lg'|'xl',
 *   className?: string,
 *   children: React.ReactNode
 * }} props
 */
export function ModalWrapper({
  isOpen,
  onClose,
  title,
  description,
  size = 'md',
  className,
  children,
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div
        className={cn(
          'relative w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl border border-slate-100 z-10 space-y-4 animate-in fade-in zoom-in-95 duration-150',
          sizeClasses[size] ?? sizeClasses.md,
          className
        )}
      >
        <div className="flex items-start justify-between">
          <div>
            {title && (
              <h3 id="modal-title" className="text-lg font-semibold text-[#111827]">
                {title}
              </h3>
            )}
            {description && <p className="text-sm text-[#4B5563] mt-1">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#4B5563] hover:text-[#111827] hover:bg-slate-100 rounded-lg p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

export default ModalWrapper;

