import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { AppShell, PageHeader, SectionWrapper } from '@/components/layout';
import { Button, LoadingState, ErrorState, EmptyState } from '@/components/ui';
import { useGetFloorsQuery } from '../services/floorsApi';
import { FloorCard } from './FloorCard';
import { FloorFormModal } from './FloorFormModal';
import { DeleteFloorDialog } from './DeleteFloorDialog';

export function FloorsPage() {
  const navigate = useNavigate();
  const { data: floors = [], isLoading, isError, error, refetch } = useGetFloorsQuery();

  const [formOpen, setFormOpen] = useState(false);
  const [editingFloor, setEditingFloor] = useState(null);
  const [deletingFloor, setDeletingFloor] = useState(null);

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          title="Factory Floors"
          description="Organize your factory floor hierarchy and inspect equipment distribution."
          actions={
            <Button
              onClick={() => {
                setEditingFloor(null);
                setFormOpen(true);
              }}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Add Floor
            </Button>
          }
        />

        <SectionWrapper title="All Floors" description="Select a floor to view or manage assigned machines.">
          {isLoading ? (
            <LoadingState message="Loading floors..." />
          ) : isError ? (
            <ErrorState
              title="Failed to load floors"
              message={error?.data?.error?.message || 'Unable to load factory floors.'}
              onRetry={refetch}
            />
          ) : floors.length === 0 ? (
            <EmptyState
              title="No factory floors yet"
              description="Create your first factory floor to organize machines."
              action={{ label: 'Add Floor', onClick: () => setFormOpen(true) }}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {floors.map((floor) => (
                <FloorCard
                  key={floor.id}
                  floor={floor}
                  onView={(id) => navigate(`/floors/${id}`)}
                  onEdit={(f) => {
                    setEditingFloor(f);
                    setFormOpen(true);
                  }}
                  onDelete={(f) => setDeletingFloor(f)}
                />
              ))}
            </div>
          )}
        </SectionWrapper>
      </div>

      <FloorFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingFloor(null);
        }}
        initialFloor={editingFloor}
      />

      <DeleteFloorDialog
        floor={deletingFloor}
        isOpen={Boolean(deletingFloor)}
        onClose={() => setDeletingFloor(null)}
      />
    </AppShell>
  );
}
