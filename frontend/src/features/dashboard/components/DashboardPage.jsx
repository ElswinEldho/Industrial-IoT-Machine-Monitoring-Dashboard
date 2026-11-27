import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw } from 'lucide-react';
import { AppShell, PageHeader, SectionWrapper } from '@/components/layout';
import { Button, LoadingState, ErrorState, EmptyState } from '@/components/ui';
import {
  useGetMachinesQuery,
  setSearchQuery,
  setStatusFilter,
  selectMachine,
  clearSelectedMachine,
  MachineFilters,
  MachineCard,
  MachineDetailModal,
} from '@/features/machines';
import { DashboardSummary } from './DashboardSummary';

export function DashboardPage() {
  const dispatch = useDispatch();
  const { searchQuery, statusFilter, selectedMachineId } = useSelector((state) => state.machinesUi);
  const { data: machines = [], isLoading, isError, error, refetch, isFetching } = useGetMachinesQuery();

  const filteredMachines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return machines.filter((machine) => {
      const matchesName = !q || machine.name.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || machine.status === statusFilter;
      return matchesName && matchesStatus;
    });
  }, [machines, searchQuery, statusFilter]);

  const selectedMachine = useMemo(
    () => machines.find((m) => m.id === selectedMachineId) || null,
    [machines, selectedMachineId]
  );

  return (
    <AppShell>
      <PageHeader
        title="Machine Monitoring Dashboard"
        description="Monitor live operating status, temperature, and vibration across factory equipment."
        actions={
          <Button variant="secondary" onClick={refetch} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        }
      />

      <div className="space-y-6">
        <DashboardSummary machines={machines} />

        <SectionWrapper title="Equipment Overview">
          <div className="space-y-4">
            <MachineFilters
              searchQuery={searchQuery}
              statusFilter={statusFilter}
              onSearchChange={(value) => dispatch(setSearchQuery(value))}
              onStatusChange={(value) => dispatch(setStatusFilter(value))}
            />

            {isLoading ? (
              <LoadingState message="Loading machines..." />
            ) : isError ? (
              <ErrorState
                title="Failed to load machines"
                message={error?.data?.error?.message || 'Unable to reach the monitoring API.'}
                onRetry={refetch}
              />
            ) : filteredMachines.length === 0 ? (
              <EmptyState
                title="No matching machines"
                description="Try adjusting your search query or status filter."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {filteredMachines.map((machine) => (
                  <MachineCard
                    key={machine.id}
                    machine={machine}
                    onSelect={(id) => dispatch(selectMachine(id))}
                  />
                ))}
              </div>
            )}
          </div>
        </SectionWrapper>
      </div>

      <MachineDetailModal
        machine={selectedMachine}
        isOpen={Boolean(selectedMachine)}
        onClose={() => dispatch(clearSelectedMachine())}
      />
    </AppShell>
  );
}
