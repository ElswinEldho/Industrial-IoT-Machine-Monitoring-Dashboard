import { cn } from '@/lib/utils/cn';

/**
 * Responsive Collapsible Sidebar wrapper.
 */
export function Sidebar({
  brand,
  footer,
  theme = 'light',
  collapsed = false,
  className,
  children,
}) {
  const isDark = theme === 'dark';

  return (
    <aside
      className={cn(
        'flex flex-col h-screen shrink-0 border-r transition-[width] duration-200 ease-in-out overflow-hidden',
        collapsed ? 'w-[72px]' : 'w-[260px]',
        isDark
          ? 'glass-sidebar border-r text-white'
          : 'bg-white border-slate-200 text-[#111827]',
        className
      )}
    >
      {brand && (
        <div
          className={cn(
            'min-h-16 flex items-center border-b transition-all duration-200',
            collapsed ? 'px-2 justify-center' : 'px-4 justify-between',
            isDark ? 'border-[#1E293B]' : 'border-slate-200'
          )}
        >
          {brand}
        </div>
      )}
      <div className={cn('flex-1 overflow-y-auto py-4 space-y-1', collapsed ? 'px-2.5' : 'px-3')}>
        {children}
      </div>
      {footer && (
        <div
          className={cn(
            'border-t transition-all duration-200',
            collapsed ? 'p-2.5 flex justify-center' : 'p-4',
            isDark ? 'border-[#1E293B]' : 'border-slate-200'
          )}
        >
          {footer}
        </div>
      )}
    </aside>
  );
}

export default Sidebar;
