import { cn } from '@/lib/utils/cn';

const STATUS_STYLES = {
  running: {
    label: 'Running',
    classes: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  idle: {
    label: 'Idle',
    classes: 'bg-amber-100 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  fault: {
    label: 'Fault',
    classes: 'bg-red-100 text-red-800 border-red-200',
    dot: 'bg-red-500',
  },
};

export function MachineStatusBadge({ status, className }) {
  const config = STATUS_STYLES[status] || {
    label: status || 'Unknown',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        config.classes,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
      {config.label}
    </span>
  );
}
