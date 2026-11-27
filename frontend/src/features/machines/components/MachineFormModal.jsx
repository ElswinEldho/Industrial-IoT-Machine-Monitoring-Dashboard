import { useState, useEffect } from 'react';
import { Button, Alert, TextInput, NumberInput, Select } from '@/components/ui';
import { ModalWrapper } from '@/components/overlays';
import { useToast } from '@/providers';
import { useCreateMachineMutation, useUpdateMachineMutation } from '../services/machinesApi';

const INITIAL_STATUS_OPTIONS = [
  { value: 'running', label: 'Running' },
  { value: 'idle', label: 'Idle' },
  { value: 'fault', label: 'Fault' },
];

export function MachineFormModal({
  isOpen,
  onClose,
  floors = [],
  defaultFloorId = '',
  initialMachine = null,
}) {
  const isEdit = Boolean(initialMachine);
  const { addToast } = useToast();
  const [createMachine, { isLoading: isCreating }] = useCreateMachineMutation();
  const [updateMachine, { isLoading: isUpdating }] = useUpdateMachineMutation();
  const isSubmitting = isCreating || isUpdating;

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [floorId, setFloorId] = useState('');
  const [status, setStatus] = useState('running');
  const [temperature, setTemperature] = useState('65');
  const [vibration, setVibration] = useState('1.5');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setId(initialMachine?.id || '');
      setName(initialMachine?.name || '');
      setFloorId(initialMachine?.floorId ?? (defaultFloorId || floors[0]?.id || ''));
      setStatus(initialMachine?.status || 'running');
      setTemperature(initialMachine ? String(initialMachine.temperature) : '65');
      setVibration(initialMachine ? String(initialMachine.vibration) : '1.5');
      setErrors({});
      setApiError(null);
    }
  }, [isOpen, initialMachine, defaultFloorId, floors]);

  const floorOptions = floors.map((f) => ({ value: f.id, label: `${f.name} (${f.id})` }));

  function validate() {
    const next = {};
    if (!isEdit && !id.trim()) next.id = 'Machine ID is required.';
    if (!name.trim()) next.name = 'Machine name is required.';
    if (!floorId) next.floorId = 'Please select a floor.';
    if (!isEdit) {
      if (temperature === '' || Number.isNaN(Number(temperature))) {
        next.temperature = 'Temperature must be a valid number.';
      }
      if (vibration === '' || Number.isNaN(Number(vibration))) {
        next.vibration = 'Vibration must be a valid number.';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate() || isSubmitting) return;
    setApiError(null);

    try {
      if (isEdit) {
        await updateMachine({
          id: initialMachine.id,
          name: name.trim(),
          floorId,
        }).unwrap();
        addToast({ title: 'Machine Updated', message: `${name.trim()} updated.`, variant: 'success' });
      } else {
        await createMachine({
          id: id.trim(),
          name: name.trim(),
          floorId,
          status,
          temperature: Number(temperature),
          vibration: Number(vibration),
        }).unwrap();
        addToast({ title: 'Machine Added', message: `${name.trim()} added.`, variant: 'success' });
      }
      onClose();
    } catch (err) {
      setApiError(err?.data?.error?.message || 'Unable to save machine.');
    }
  }

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? `Edit Machine (${initialMachine.id})` : 'Add Machine'}
      description={
        isEdit
          ? 'Update machine name or reassign to another floor.'
          : 'Register a new machine and assign it to a factory floor.'
      }
    >
      {floors.length === 0 ? (
        <div className="space-y-4">
          <Alert variant="warning" title="No Floors Available">
            Create at least one factory floor before adding or assigning machines.
          </Alert>
          <div className="flex justify-end">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {apiError && (
            <Alert variant="error" title="Save Failed">
              {apiError}
            </Alert>
          )}

          {!isEdit && (
            <TextInput
              label="Machine ID"
              name="machineId"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="e.g. M-105"
              error={errors.id}
              required
            />
          )}

          <TextInput
            label="Machine Name"
            name="machineName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. CNC Mill 2"
            error={errors.name}
            required
          />

          <Select
            label="Floor"
            name="machineFloor"
            value={floorId}
            onChange={(e) => setFloorId(e.target.value)}
            options={floorOptions}
            placeholder="Select a floor"
            error={errors.floorId}
            required
          />

          {!isEdit && (
            <>
              <Select
                label="Initial Status"
                name="machineStatus"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                options={INITIAL_STATUS_OPTIONS}
                required
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <NumberInput
                  label="Temperature (°C)"
                  name="machineTemperature"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  step="0.1"
                  error={errors.temperature}
                  required
                />
                <NumberInput
                  label="Vibration (mm/s)"
                  name="machineVibration"
                  value={vibration}
                  onChange={(e) => setVibration(e.target.value)}
                  step="0.1"
                  error={errors.vibration}
                  required
                />
              </div>
            </>
          )}

          <div className="border-t border-slate-100 pt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Machine'}
            </Button>
          </div>
        </form>
      )}
    </ModalWrapper>
  );
}
