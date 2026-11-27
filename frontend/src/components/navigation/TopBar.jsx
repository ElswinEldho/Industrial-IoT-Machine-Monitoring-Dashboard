import { cn } from '@/lib/utils/cn';

/**
 * Top application navigation bar.
 * @param {{
 *   left?: React.ReactNode,
 *   right?: React.ReactNode,
 *   theme?: 'light'|'dark',
 *   className?: string
 * }} props
 */
export function TopBar({ left, right, theme = 'light', className }) {
  const isDark = theme === 'dark';

  return (
    <header
      className={cn(
        'h-16 border-b px-6 flex items-center justify-between z-10',
        isDark
          ? 'glass-sidebar border-b text-white'
          : 'bg-white border-slate-200 text-[#111827]',
        className
      )}
    >
      <div className="flex items-center gap-4">{left}</div>
      <div className="flex items-center gap-4">{right}</div>
    </header>
  );
}

export default TopBar;
