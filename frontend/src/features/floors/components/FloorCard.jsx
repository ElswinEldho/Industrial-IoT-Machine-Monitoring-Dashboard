import { Layers, ArrowRight, Pencil, Trash2 } from 'lucide-react';
import { Badge, Button } from '@/components/ui';

export function FloorCard({ floor, onView, onEdit, onDelete }) {
  return (
    <div className="glass-card rounded-2xl px-3.5 py-3 h-full flex flex-col justify-between transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-mono font-semibold text-[#475569] leading-tight">
                {floor.id}
              </p>
              <h3 className="text-[15px] font-semibold text-[#111827] leading-tight truncate mt-0.5">
                {floor.name}
              </h3>
            </div>
          </div>
          <Badge variant="neutral" className="shrink-0">{floor.totalMachines} Machines</Badge>
        </div>

        {floor.description && (
          <p className="mt-1.5 text-xs text-[#475569] line-clamp-1">{floor.description}</p>
        )}

        <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-green-50/90 border border-green-100 py-1 px-2">
            <p className="text-xs font-semibold text-green-800 leading-tight">Running</p>
            <p className="text-sm font-bold text-green-900 tabular-nums leading-tight mt-0.5">
              {floor.runningCount}
            </p>
          </div>
          <div className="rounded-lg bg-amber-50/90 border border-amber-100 py-1 px-2">
            <p className="text-xs font-semibold text-amber-800 leading-tight">Idle</p>
            <p className="text-sm font-bold text-amber-900 tabular-nums leading-tight mt-0.5">
              {floor.idleCount}
            </p>
          </div>
          <div className="rounded-lg bg-red-50/90 border border-red-100 py-1 px-2">
            <p className="text-xs font-semibold text-red-800 leading-tight">Fault</p>
            <p className="text-sm font-bold text-red-900 tabular-nums leading-tight mt-0.5">
              {floor.faultCount}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-2.5 pt-2 border-t border-[#DCE6F3] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onView(floor.id)}
          className="inline-flex items-center text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded py-1"
        >
          View Floor
          <ArrowRight className="h-3.5 w-3.5 ml-1" aria-hidden="true" />
        </button>
        <div className="flex items-center gap-1">
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(floor)}
              aria-label={`Edit ${floor.name}`}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(floor)}
              aria-label={`Delete ${floor.name}`}
            >
              <Trash2 className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
