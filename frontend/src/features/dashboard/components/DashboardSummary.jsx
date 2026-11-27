import { Layers, Cpu, CheckCircle2, PauseCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

function KpiGlassCard({ label, value, subtitle, icon, iconBg, tintClass }) {
  return (
    <div className={cn('glass-card rounded-2xl p-5 flex flex-col justify-between h-full transition-shadow hover:shadow-md', tintClass)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[#475569] truncate">{label}</p>
          <p className="mt-2 text-[28px] leading-none font-bold text-[#111827] tabular-nums">{value}</p>
        </div>
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', iconBg)}>
          {icon}
        </div>
      </div>
      {subtitle && (
        <p className="mt-3 text-xs font-medium text-[#475569]">{subtitle}</p>
      )}
    </div>
  );
}

export function DashboardSummary({ floors = [], machines = [] }) {
  const totalFloors = floors.length;
  const total = machines.length;
  const running = machines.filter((m) => m.status === 'running').length;
  const idle = machines.filter((m) => m.status === 'idle').length;
  const fault = machines.filter((m) => m.status === 'fault').length;

  const pct = (count) => (total > 0 ? `${Math.round((count / total) * 100)}% of machines` : '0% of machines');

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      <KpiGlassCard
        label="Total Floors"
        value={String(totalFloors)}
        subtitle="Active factory zones"
        icon={<Layers className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />}
        iconBg="bg-blue-50"
      />
      <KpiGlassCard
        label="Total Machines"
        value={String(total)}
        subtitle="Monitored equipment"
        icon={<Cpu className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />}
        iconBg="bg-blue-50"
      />
      <KpiGlassCard
        label="Running"
        value={String(running)}
        subtitle={pct(running)}
        icon={<CheckCircle2 className="h-5 w-5 text-[#16A34A]" aria-hidden="true" />}
        iconBg="bg-green-50"
      />
      <KpiGlassCard
        label="Idle"
        value={String(idle)}
        subtitle={pct(idle)}
        icon={<PauseCircle className="h-5 w-5 text-[#D97706]" aria-hidden="true" />}
        iconBg="bg-amber-50"
      />
      <div className="col-span-2 md:col-span-1 h-full">
        <KpiGlassCard
          label="Faults"
          value={String(fault)}
          subtitle={pct(fault)}
          icon={<AlertTriangle className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />}
          iconBg="bg-red-50"
        />
      </div>
    </div>
  );
}
