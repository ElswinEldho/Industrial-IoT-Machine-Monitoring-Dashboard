import { useState, useEffect } from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import { Button, Alert } from '@/components/ui';
import { ModalWrapper } from '@/components/overlays';
import { useToast } from '@/providers';
import { useDeleteFloorMutation } from '../services/floorsApi';

export function DeleteFloorDialog({ floor, isOpen, onClose, onDeleted }) {
  const { addToast } = useToast();
  const [deleteFloor, { isLoading }] = useDeleteFloorMutation();
  const [errorMessage, setErrorMessage] = useState(null);
  const [blockedCount, setBlockedCount] = useState(null);

  useEffect(() => {
    setErrorMessage(null);
    setBlockedCount(null);
  }, [floor?.id, isOpen]);

  if (!floor) return null;

  const assignedCount = blockedCount ?? (floor.totalMachines || 0);
  const isBlocked = assignedCount > 0;

  async function handleConfirmDelete() {
    if (isLoading || isBlocked) return;
    setErrorMessage(null);
    try {
      await deleteFloor(floor.id).unwrap();
      addToast({
        title: 'Floor Deleted',
        message: `${floor.name} (${floor.id}) has been deleted.`,
        variant: 'success',
      });
      onClose();
      onDeleted?.(floor.id);
    } catch (err) {
      const serverCount = err?.data?.error?.details?.assignedMachineCount;
      if (err?.status === 409 && typeof serverCount === 'number') {
        setBlockedCount(serverCount);
        return;
      }
      const msg = err?.data?.error?.message || 'Could not delete floor. Please try again.';
      setErrorMessage(msg);
      addToast({
        title: 'Delete Failed',
        message: msg,
        variant: 'error',
      });
    }
  }

  if (isBlocked) {
    return (
      <ModalWrapper isOpen={isOpen} onClose={onClose} title="Cannot Delete Floor" size="sm">
        <div className="space-y-4 text-sm">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-900">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              This floor currently contains <strong>{assignedCount}</strong>{' '}
              {assignedCount === 1 ? 'machine' : 'machines'}. Please reassign or delete all machines
              assigned to this floor before deleting it.
            </p>
          </div>

          <div className="rounded-xl border border-[#DCE6F3] bg-slate-50 px-4 py-3 space-y-1">
            <p className="text-xs font-mono font-semibold text-[#475569]">{floor.id}</p>
            <p className="text-sm font-semibold text-[#111827]">{floor.name}</p>
          </div>

          <div className="border-t border-slate-100 pt-4 flex justify-end">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </ModalWrapper>
    );
  }

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="Delete Floor?" size="sm">
      <div className="space-y-4 text-sm">
        {errorMessage && (
          <Alert variant="error" title="Delete Failed">
            {errorMessage}
          </Alert>
        )}

        <p className="text-[#475569] leading-relaxed">
          Are you sure you want to delete this floor? This action cannot be undone.
        </p>

        <div className="rounded-xl border border-[#DCE6F3] bg-slate-50 px-4 py-3 space-y-1">
          <p className="text-xs font-mono font-semibold text-[#475569]">{floor.id}</p>
          <p className="text-sm font-semibold text-[#111827]">{floor.name}</p>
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
            {isLoading ? 'Deleting...' : 'Delete Floor'}
          </Button>
        </div>
      </div>
    </ModalWrapper>
  );
}
