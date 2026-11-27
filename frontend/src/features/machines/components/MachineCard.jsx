import { Thermometer, Activity, Layers } from 'lucide-react';
import { Badge } from '@/components/ui';
import { MachineStatusBadge } from './MachineStatusBadge';

export function MachineCard({ machine, floorName, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(machine.id)}
      aria-label={`Inspect ${machine.name} (${machine.id})`}
      className="group text-left w-full h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
    >
      <div className="glass-card rounded-2xl p-4 h-full flex flex-col justify-between transition-all duration-150 group-hover:border-brand-500 group-hover:shadow-md">
        <div>
          {/* Top Row: ID & Status */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-semibold text-[#475569]">{machine.id}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              {machine.status === 'fault' && machine.isAcknowledged && (
                <Badge variant="info" size="sm">
                  Acknowledged
                </Badge>
              )}
              <MachineStatusBadge status={machine.status} />
            </div>
          </div>

          {/* Middle: Prominent Name & Assigned Floor */}
          <div className="mt-2.5">
            <h3 className="text-base font-semibold text-[#111827] truncate group-hover:text-brand-600 transition-colors">
              {machine.name}
            </h3>
            <div className="mt-1.5 flex items-center gap-1.5 min-h-[20px]">
              <Layers className="h-3.5 w-3.5 text-[#475569] shrink-0" aria-hidden="true" />
              {floorName ? (
                <span className="text-xs font-medium text-[#475569] truncate">{floorName}</span>
              ) : (
                <Badge variant="warning" size="sm">
                  Unassigned
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Bottom: Sensor Metrics */}
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/60 pt-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/75 border border-white/80 text-[#374151]">
              <Thermometer className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#475569]">Temperature</p>
              <p className="text-sm font-bold text-[#111827] tabular-nums">{machine.temperature} °C</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/75 border border-white/80 text-[#2563EB]">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#475569]">Vibration</p>
              <p className="text-sm font-bold text-[#111827] tabular-nums">{machine.vibration} mm/s</p>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
