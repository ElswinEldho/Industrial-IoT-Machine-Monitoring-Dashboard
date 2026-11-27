import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Pencil, ArrowLeft, Trash2, Cpu, CheckCircle2, PauseCircle, AlertTriangle } from 'lucide-react';
import { AppShell, PageHeader, SectionWrapper } from '@/components/layout';
import { Breadcrumb } from '@/components/navigation';
import { Button, StatCard, LoadingState, ErrorState, EmptyState } from '@/components/ui';
import {
  useGetMachinesQuery,
  MachineCard,
  MachineDetailModal,
  MachineFormModal,
} from '@/features/machines';
import { useGetFloorsQuery, useGetFloorByIdQuery } from '../services/floorsApi';
import { FloorFormModal } from './FloorFormModal';
import { DeleteFloorDialog } from './DeleteFloorDialog';

export function FloorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: floor, isLoading: floorLoading, isError: floorError, error: floorErr, refetch } = useGetFloorByIdQuery(id);
  const { data: floors = [] } = useGetFloorsQuery();
  const { data: machines = [], isLoading: machinesLoading } = useGetMachinesQuery({ floorId: id });

  const [selectedMachineId, setSelectedMachineId] = useState(null);
  const [editFloorOpen, setEditFloorOpen] = useState(false);
  const [deleteFloorOpen, setDeleteFloorOpen] = useState(false);
  const [machineFormOpen, setMachineFormOpen] = useState(false);
  const [editingMachine, setEditingMachine] = useState(null);

  const selectedMachine = useMemo(
    () => machines.find((m) => m.id === selectedMachineId) || null,
    [machines, selectedMachineId]
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <Breadcrumb
          items={[
            { label: 'Dashboard', href: '/' },
            { label: 'Floors', href: '/floors' },
            { label: floor?.name || id },
          ]}
        />

        {floorLoading ? (
          <LoadingState message="Loading floor details..." />
        ) : floorError || !floor ? (
          <ErrorState
            title="Floor not found"
            message={floorErr?.data?.error?.message || `Floor '${id}' could not be loaded.`}
            onRetry={refetch}
          />
        ) : (
          <>
            <PageHeader
              title={floor.name}
              description={floor.description || `Floor ID: ${floor.id}`}
              actions={
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => navigate('/floors')}
                    leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                  >
                    All Floors
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setEditFloorOpen(true)}
                    leftIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
                  >
                    Edit Floor
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setDeleteFloorOpen(true)}
                    leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                  >
                    Delete Floor
                  </Button>
                  <Button
                    onClick={() => {
                      setEditingMachine(null);
                      setMachineFormOpen(true);
                    }}
                    leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  >
                    Add Machine
                  </Button>
                </div>
              }
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Floor Machines"
                value={String(floor.totalMachines)}
                icon={<Cpu className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />}
                iconClassName="bg-blue-50"
              />
              <StatCard
                label="Running"
                value={String(floor.runningCount)}
                icon={<CheckCircle2 className="h-5 w-5 text-[#16A34A]" aria-hidden="true" />}
                iconClassName="bg-green-50"
              />
              <StatCard
                label="Idle"
                value={String(floor.idleCount)}
                icon={<PauseCircle className="h-5 w-5 text-[#D97706]" aria-hidden="true" />}
                iconClassName="bg-amber-50"
              />
              <StatCard
                label="Faults"
                value={String(floor.faultCount)}
                icon={<AlertTriangle className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />}
                iconClassName="bg-red-50"
              />
            </div>

            <section className="glass-panel rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-lg sm:text-xl font-semibold text-[#111827]">Assigned Equipment</h2>
                <p className="text-sm text-[#475569] mt-0.5">{`Machines assigned to ${floor.name}.`}</p>
              </div>
              {machinesLoading ? (
                <LoadingState message="Loading machines..." />
              ) : machines.length === 0 ? (
                <EmptyState
                  title="No machines on this floor"
                  description="Add a new machine or reassign an existing machine to this floor."
                  action={{
                    label: 'Add Machine to Floor',
                    onClick: () => {
                      setEditingMachine(null);
                      setMachineFormOpen(true);
                    },
                  }}
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {machines.map((machine) => (
                    <MachineCard
                      key={machine.id}
                      machine={machine}
                      floorName={floor.name}
                      onSelect={(mId) => setSelectedMachineId(mId)}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <FloorFormModal
        isOpen={editFloorOpen}
        onClose={() => setEditFloorOpen(false)}
        initialFloor={floor}
      />

      <DeleteFloorDialog
        floor={floor}
        isOpen={deleteFloorOpen}
        onClose={() => setDeleteFloorOpen(false)}
        onDeleted={() => navigate('/floors')}
      />

      <MachineFormModal
        isOpen={machineFormOpen}
        onClose={() => {
          setMachineFormOpen(false);
          setEditingMachine(null);
        }}
        floors={floors}
        defaultFloorId={floor?.id || ''}
        initialMachine={editingMachine}
      />

      <MachineDetailModal
        machine={selectedMachine}
        floorName={floor?.name || ''}
        isOpen={Boolean(selectedMachine)}
        onClose={() => setSelectedMachineId(null)}
        onEdit={(m) => {
          setSelectedMachineId(null);
          setEditingMachine(m);
          setMachineFormOpen(true);
        }}
      />
    </AppShell>
  );
}
