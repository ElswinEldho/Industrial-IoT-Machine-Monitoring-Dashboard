import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Alert } from '@/components/ui';
import { ModalWrapper } from '@/components/overlays';
import { useToast } from '@/providers';
import { useDeleteMachineMutation } from '../services/machinesApi';

export function DeleteMachineDialog({ machine, isOpen, onClose, onDeleted }) {
  const { addToast } = useToast();
  const [deleteMachine, { isLoading }] = useDeleteMachineMutation();
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    setErrorMessage(null);
  }, [machine?.id, isOpen]);

  if (!machine) return null;

  async function handleConfirmDelete() {
    if (isLoading) return;
    setErrorMessage(null);
    try {
      await deleteMachine(machine.id).unwrap();
      addToast({
        title: 'Machine Deleted',
        message: `${machine.name} (${machine.id}) has been deleted.`,
        variant: 'success',
      });
      onClose();
      onDeleted?.(machine.id);
    } catch (err) {
      const msg = err?.data?.error?.message || 'Could not delete machine. Please try again.';
      setErrorMessage(msg);
      addToast({
        title: 'Delete Failed',
        message: msg,
        variant: 'error',
      });
    }
  }

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Delete Machine?" size="sm">
      <div className="space-y-4 text-sm">
        {errorMessage && (
          <Alert variant="error" title="Delete Failed">
            {errorMessage}
          </Alert>
        )}

        <p className="text-[#475569] leading-relaxed">
          Are you sure you want to delete this machine? This action cannot be undone.
        </p>

        <div className="rounded-xl border border-[#DCE6F3] bg-slate-50 px-4 py-3 space-y-1">
          <p className="text-xs font-mono font-semibold text-[#475569]">{machine.id}</p>
          <p className="text-sm font-semibold text-[#111827]">{machine.name}</p>
        </div>

        <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirmDelete}
            loading={isLoading}
            leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
          >
            {isLoading ? 'Deleting...' : 'Delete Machine'}
          </Button>
        </div>
      </div>
    </ModalWrapper>
  );
}
