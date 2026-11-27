import { useState, useEffect } from 'react';
import { Button, Alert, TextInput, Textarea } from '@/components/ui';
import { ModalWrapper } from '@/components/overlays';
import { useToast } from '@/providers';
import { useCreateFloorMutation, useUpdateFloorMutation } from '../services/floorsApi';

export function FloorFormModal({ isOpen, onClose, initialFloor = null }) {
  const isEdit = Boolean(initialFloor);
  const { addToast } = useToast();
  const [createFloor, { isLoading: isCreating }] = useCreateFloorMutation();
  const [updateFloor, { isLoading: isUpdating }] = useUpdateFloorMutation();
  const isSubmitting = isCreating || isUpdating;

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setId(initialFloor?.id || '');
      setName(initialFloor?.name || '');
      setDescription(initialFloor?.description || '');
      setErrors({});
      setApiError(null);
    }
  }, [isOpen, initialFloor]);

  function validate() {
    const next = {};
    if (!isEdit && !id.trim()) next.id = 'Floor ID is required.';
    if (!name.trim()) next.name = 'Floor name is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate() || isSubmitting) return;
    setApiError(null);

    try {
      if (isEdit) {
        await updateFloor({ id: initialFloor.id, name: name.trim(), description: description.trim() }).unwrap();
        addToast({ title: 'Floor Updated', message: `${name.trim()} updated.`, variant: 'success' });
      } else {
        await createFloor({ id: id.trim(), name: name.trim(), description: description.trim() }).unwrap();
        addToast({ title: 'Floor Created', message: `${name.trim()} added.`, variant: 'success' });
      }
      onClose();
    } catch (err) {
      setApiError(err?.data?.error?.message || 'Unable to save floor.');
    }
  }

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Floor (${initialFloor.id})` : 'Add Factory Floor'}
      description={isEdit ? 'Update floor name or description.' : 'Create a new floor to organize factory machines.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {apiError && (
          <Alert variant="error" title="Save Failed">
            {apiError}
          </Alert>
        )}

        {!isEdit && (
          <TextInput
            label="Floor ID"
            name="floorId"
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="e.g. FL-1"
            error={errors.id}
            required
          />
        )}

        <TextInput
          label="Floor Name"
          name="floorName"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Assembly Floor 1"
          error={errors.name}
          required
        />

        <Textarea
          label="Description"
          name="floorDescription"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional notes about this floor..."
        />

        <div className="border-t border-slate-100 pt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Floor'}
          </Button>
        </div>
      </form>
    </ModalWrapper>
  );
}
