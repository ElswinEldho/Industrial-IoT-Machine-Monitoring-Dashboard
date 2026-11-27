import { Thermometer, Activity, Layers, Eye, Trash2 } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { formatDateTime } from '@/lib/formatters';
import { MachineStatusBadge } from './MachineStatusBadge';

export function EquipmentTable({ machines = [], floorNameMap, onSelect, onDelete }) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/60 text-sm">
          <thead className="bg-white/50">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                Machine ID
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                Machine Name
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                Floor
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                Status
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                Temperature
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                Vibration
              </th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                Last Updated
              </th>
              <th scope="col" className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-[#475569]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/50">
            {machines.map((machine) => {
              const floorName = machine.floorId ? floorNameMap.get(machine.floorId) : null;
              return (
                <tr
                  key={machine.id}
                  onClick={() => onSelect(machine.id)}
                  className="cursor-pointer transition-colors hover:bg-white/55"
                >
                  <td className="px-4 py-3.5 whitespace-nowrap font-mono text-xs font-semibold text-[#475569]">
                    {machine.id}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap font-semibold text-[#111827] text-[15px]">
                    {machine.name}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {floorName ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#374151]">
                        <Layers className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
                        {floorName}
                      </span>
                    ) : (
                      <Badge variant="warning" size="sm">
                        Unassigned
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <MachineStatusBadge status={machine.status} />
                      {machine.status === 'fault' && machine.isAcknowledged && (
                        <Badge variant="info" size="sm">
                          Acknowledged
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#111827] tabular-nums">
                      <Thermometer className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                      {machine.temperature} °C
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#111827] tabular-nums">
                      <Activity className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                      {machine.vibration} mm/s
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-[#475569] tabular-nums">
                    {formatDateTime(machine.lastUpdated)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(machine.id);
                        }}
                        leftIcon={<Eye className="h-4 w-4" aria-hidden="true" />}
                        aria-label={`Inspect ${machine.name} (${machine.id})`}
                      >
                        Details
                      </Button>
                      {onDelete && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(machine);
                          }}
                          leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                          aria-label={`Delete ${machine.name} (${machine.id})`}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
