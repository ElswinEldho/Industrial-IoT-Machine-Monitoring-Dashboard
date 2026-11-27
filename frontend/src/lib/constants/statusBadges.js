export const StatusVariants = {
  running: { label: 'Running', variant: 'success' },
  idle: { label: 'Idle', variant: 'warning' },
  fault: { label: 'Fault', variant: 'danger' },
  active: { label: 'Active', variant: 'success' },
  inactive: { label: 'Inactive', variant: 'neutral' },
  pending: { label: 'Pending', variant: 'warning' },
  completed: { label: 'Completed', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
  error: { label: 'Error', variant: 'danger' },
};

export const STATUS_BADGE_MAP = StatusVariants;

export function getStatusBadgeConfig(status) {
  const key = String(status || '').toLowerCase();
  return STATUS_BADGE_MAP[key] || { label: status || 'Unknown', variant: 'neutral' };
}
