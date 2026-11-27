import { Thermometer, Activity } from 'lucide-react';
import { Card } from '@/components/ui';
import { MachineStatusBadge } from './MachineStatusBadge';

export function MachineCard({ machine, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(machine.id)}
      className="text-left w-full focus:outline-none focus:ring-2 focus:ring-slate-400 rounded-xl"
    >
      <Card className="h-full transition-shadow hover:shadow-md">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-mono text-slate-500">{machine.id}</p>
            <h3 className="text-base font-semibold text-slate-900 mt-0.5">{machine.name}</h3>
          </div>
          <MachineStatusBadge status={machine.status} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            <Thermometer className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Temperature</p>
              <p className="text-sm font-semibold text-slate-900">{machine.temperature} °C</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Vibration</p>
              <p className="text-sm font-semibold text-slate-900">{machine.vibration} mm/s</p>
            </div>
          </div>
        </div>
      </Card>
    </button>
  );
}
