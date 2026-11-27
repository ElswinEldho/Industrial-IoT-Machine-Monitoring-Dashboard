import { Button } from '@/components/ui';
import { ModalWrapper } from '@/components/overlays';
import { formatDate } from '@/lib/formatters';
import { useToast } from '@/providers';
import { useUpdateMachineStatusMutation } from '../services/machinesApi';
import { MachineStatusBadge } from './MachineStatusBadge';

export function MachineDetailModal({ machine, isOpen, onClose }) {
  const { addToast } = useToast();
  const [updateStatus, { isLoading }] = useUpdateMachineStatusMutation();

  if (!machine) return null;

  async function handleAcknowledgeFault() {
    try {
      await updateStatus({ id: machine.id, status: 'idle' }).unwrap();
      addToast({
        title: 'Fault Acknowledged',
        message: `${machine.name} status updated to idle.`,
        variant: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Update Failed',
        message: err?.data?.error?.message || 'Could not update machine status.',
        variant: 'error',
      });
    }
  }

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={`${machine.name} (${machine.id})`}
      footer={
        <div className="flex items-center justify-end gap-2">
          {machine.status === 'fault' && (
            <Button
              variant="danger"
              onClick={handleAcknowledgeFault}
              disabled={isLoading}
            >
              {isLoading ? 'Acknowledging...' : 'Acknowledge Fault'}
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Operating Status</span>
          <MachineStatusBadge status={machine.status} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Temperature</span>
          <span className="font-semibold text-slate-900">{machine.temperature} °C</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Vibration</span>
          <span className="font-semibold text-slate-900">{machine.vibration} mm/s</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500">Last Updated</span>
          <span className="text-slate-700">{formatDate(machine.lastUpdated)}</span>
        </div>
      </div>
    </ModalWrapper>
  );
}
