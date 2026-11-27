import { useState, useEffect } from 'react';
import { Thermometer, Activity, Clock, Layers, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import { Button, Alert, Badge } from '@/components/ui';
import { ModalWrapper } from '@/components/overlays';
import { formatDateTime } from '@/lib/formatters';
import { useToast } from '@/providers';
import { useAcknowledgeMachineFaultMutation } from '../services/machinesApi';
import { MachineStatusBadge } from './MachineStatusBadge';
import { DeleteMachineDialog } from './DeleteMachineDialog';

export function MachineDetailModal({
  machine,
  floorName,
  isOpen,
  onClose,
  onEdit,
}) {
  const { addToast } = useToast();
  const [acknowledgeFault, { isLoading: isAcking }] = useAcknowledgeMachineFaultMutation();
  const [errorMessage, setErrorMessage] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    setErrorMessage(null);
    setConfirmDeleteOpen(false);
  }, [machine?.id, isOpen]);

  if (!machine) return null;

  async function handleAcknowledgeFault() {
    if (isAcking || machine.isAcknowledged) return;
    setErrorMessage(null);
    try {
      await acknowledgeFault(machine.id).unwrap();
      addToast({
        title: 'Fault Acknowledged',
        message: `${machine.name} fault has been acknowledged. Status remains fault until resolved.`,
        variant: 'success',
      });
    } catch (err) {
      const msg = err?.data?.error?.message || 'Could not acknowledge fault. Please retry.';
      setErrorMessage(msg);
      addToast({
        title: 'Acknowledgement Failed',
        message: msg,
        variant: 'error',
      });
    }
  }

  return (
    <>
      <ModalWrapper
        isOpen={isOpen}
        onClose={onClose}
        title={machine.name}
        description={`Machine ID: ${machine.id}`}
      >
        <div className="space-y-4 text-sm">
          {errorMessage && (
            <Alert variant="error" title="Action Failed">
              {errorMessage}
            </Alert>
          )}

          <div className="flex items-center justify-between rounded-xl border border-[#CBD5E1] bg-slate-50 px-4 py-3">
            <span className="font-medium text-[#374151]">Operating Status</span>
            <div className="flex items-center gap-2">
              {machine.status === 'fault' && machine.isAcknowledged && (
                <Badge variant="info" size="sm">
                  Acknowledged
                </Badge>
              )}
              <MachineStatusBadge status={machine.status} />
            </div>
          </div>

          {machine.status === 'fault' && machine.isAcknowledged && machine.acknowledgedAt && (
            <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-blue-900">
                <CheckCircle2 className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span>Fault Acknowledged</span>
              </span>
              <span className="font-semibold text-blue-900 tabular-nums">
                {formatDateTime(machine.acknowledgedAt)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl border border-[#CBD5E1] bg-white px-4 py-3">
            <span className="flex items-center gap-2 font-medium text-[#374151]">
              <Layers className="h-4 w-4 text-[#4B5563]" aria-hidden="true" />
              <span>Assigned Floor</span>
            </span>
            {floorName ? (
              <span className="font-semibold text-[#111827]">{floorName}</span>
            ) : (
              <Badge variant="warning">Unassigned</Badge>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#CBD5E1] bg-white p-4">
              <div className="flex items-center gap-2 text-[#4B5563] text-xs font-semibold">
                <Thermometer className="h-4 w-4" aria-hidden="true" />
                <span>Temperature</span>
              </div>
              <p className="mt-1.5 text-xl font-bold text-[#111827] tabular-nums">{machine.temperature} °C</p>
            </div>
            <div className="rounded-xl border border-[#CBD5E1] bg-white p-4">
              <div className="flex items-center gap-2 text-[#4B5563] text-xs font-semibold">
                <Activity className="h-4 w-4" aria-hidden="true" />
                <span>Vibration</span>
              </div>
              <p className="mt-1.5 text-xl font-bold text-[#111827] tabular-nums">{machine.vibration} mm/s</p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#CBD5E1] bg-white px-4 py-3">
            <span className="flex items-center gap-2 font-medium text-[#374151]">
              <Clock className="h-4 w-4 text-[#4B5563]" aria-hidden="true" />
              <span>Last Updated</span>
            </span>
            <span className="font-semibold text-[#111827] tabular-nums">{formatDateTime(machine.lastUpdated)}</span>
          </div>

          <div className="border-t border-slate-100 pt-4 mt-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {onEdit && (
                <Button
                  variant="secondary"
                  onClick={() => onEdit(machine)}
                  disabled={isAcking}
                  leftIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
                >
                  Edit / Reassign
                </Button>
              )}
              <Button
                variant="destructive"
                onClick={() => setConfirmDeleteOpen(true)}
                disabled={isAcking}
                leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
              >
                Delete
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {machine.status === 'fault' && !machine.isAcknowledged && (
                <Button
                  variant="destructive"
                  onClick={handleAcknowledgeFault}
                  disabled={isAcking}
                  loading={isAcking}
                >
                  {isAcking ? 'Acknowledging...' : 'Acknowledge Fault'}
                </Button>
              )}
              {machine.status === 'fault' && machine.isAcknowledged && (
                <Badge variant="info" size="lg" className="gap-1.5">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Acknowledged
                </Badge>
              )}
              <Button variant="secondary" onClick={onClose} disabled={isAcking}>
                Close
              </Button>
            </div>
          </div>
        </div>
      </ModalWrapper>

      <DeleteMachineDialog
        machine={machine}
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onDeleted={onClose}
      />
    </>
  );
}
