import { StatCard } from '@/components/ui';

export function DashboardSummary({ machines = [] }) {
  const total = machines.length;
  const running = machines.filter((m) => m.status === 'running').length;
  const idle = machines.filter((m) => m.status === 'idle').length;
  const fault = machines.filter((m) => m.status === 'fault').length;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard title="Total Machines" value={String(total)} />
      <StatCard title="Running" value={String(running)} />
      <StatCard title="Idle" value={String(idle)} />
      <StatCard title="Faults" value={String(fault)} />
    </div>
  );
}
