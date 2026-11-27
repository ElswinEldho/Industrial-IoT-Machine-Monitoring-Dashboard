import { Badge } from '@/components/ui';
import { cn } from '@/lib/utils/cn';

const STATUS_MAP = {
  running: { label: 'Running', variant: 'success', dot: 'bg-emerald-500' },
  idle: { label: 'Idle', variant: 'warning', dot: 'bg-amber-500' },
  fault: { label: 'Fault', variant: 'danger', dot: 'bg-red-500' },
};

export function MachineStatusBadge({ status, className }) {
  const config = STATUS_MAP[status] || {
    label: status || 'Unknown',
    variant: 'neutral',
    dot: 'bg-slate-400',
  };

  return (
    <Badge variant={config.variant} className={cn('gap-1.5', className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} aria-hidden="true" />
      {config.label}
    </Badge>
  );
}
