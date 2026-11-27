import { Link, useInRouterContext } from 'react-router-dom';
import { cn } from '@/lib/utils/cn';

export function NavItem({
  href,
  icon,
  label,
  active = false,
  badge,
  collapsed = false,
  onClick,
  className,
}) {
  const inRouter = useInRouterContext();
  const classes = cn(
    'flex items-center rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
    collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5',
    active
      ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white shadow-sm'
      : 'text-slate-200 hover:bg-white/10 hover:text-white',
    className
  );

  const content = (
    <>
      {icon && (
        <span className={cn('h-5 w-5 shrink-0 flex items-center justify-center', active ? 'text-white' : 'text-slate-300')}>
          {icon}
        </span>
      )}
      {!collapsed && <span className="flex-1 truncate">{label}</span>}
      {!collapsed && badge !== undefined && (
        <span className="bg-navy-800 text-slate-200 text-xs px-2 py-0.5 rounded-full font-semibold">
          {badge}
        </span>
      )}
    </>
  );

  if (inRouter) {
    return (
      <Link
        to={href}
        onClick={onClick}
        title={collapsed ? label : undefined}
        aria-label={label}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href}
      onClick={onClick}
      title={collapsed ? label : undefined}
      aria-label={label}
      className={classes}
    >
      {content}
    </a>
  );
}

export default NavItem;
