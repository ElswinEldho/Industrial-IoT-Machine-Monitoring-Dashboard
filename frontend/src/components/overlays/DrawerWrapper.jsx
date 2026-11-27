'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

/**
 * Slide-over drawer component.
 */
export function DrawerWrapper({
  isOpen,
  onClose,
  title,
  description,
  side = 'right',
  theme = 'light',
  className,
  children,
}) {
  const isDark = theme === 'dark';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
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

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={cn('fixed inset-y-0 flex max-w-full', side === 'right' ? 'right-0 pl-10' : 'left-0 pr-10')}>
        <div
          className={cn(
            'w-screen max-w-md shadow-2xl flex flex-col',
            isDark ? 'glass-sidebar text-white border-r' : 'bg-white text-[#111827]',
            className
          )}
        >
          <div
            className={cn(
              'p-6 border-b flex items-start justify-between',
              isDark ? 'border-[#1E293B]' : 'border-slate-200'
            )}
          >
            <div>
              {title && (
                <h3 className={cn('text-lg font-semibold', isDark ? 'text-white' : 'text-[#111827]')}>
                  {title}
                </h3>
              )}
              {description && (
                <p className={cn('text-sm mt-1', isDark ? 'text-slate-300' : 'text-[#4B5563]')}>
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className={cn(
                'rounded-lg p-1.5 transition-colors',
                isDark ? 'text-slate-300 hover:text-white hover:bg-[#1E293B]' : 'text-[#4B5563] hover:text-[#111827] hover:bg-slate-100'
              )}
              aria-label="Close drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default DrawerWrapper;
