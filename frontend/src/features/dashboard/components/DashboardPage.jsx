import { useState, useMemo, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useInRouterContext } from 'react-router-dom';
import { RefreshCw, Plus } from 'lucide-react';
import { AppShell, PageHeader } from '@/components/layout';
import { Badge, Button, LoadingState, ErrorState, EmptyState, Pagination } from '@/components/ui';
import {
  useGetFloorsQuery,
  FloorCard,
  FloorFormModal,
  DeleteFloorDialog,
} from '@/features/floors';
import {
  useGetMachinesQuery,
  setSearchQuery,
  setFloorFilter,
  setStatusFilter,
  setCurrentPage,
  setPageSize,
  selectMachine,
  clearSelectedMachine,
  MachineFilters,
  EquipmentTable,
  MachineDetailModal,
  MachineFormModal,
  DeleteMachineDialog,
} from '@/features/machines';
import { DashboardSummary } from './DashboardSummary';
import { MachineStatusDistribution } from './MachineStatusDistribution';

export function DashboardPage() {
  const dispatch = useDispatch();
  const inRouter = useInRouterContext();
  const navigate = inRouter ? useNavigate() : () => {};

  const { searchQuery, floorFilter, statusFilter, selectedMachineId, currentPage, pageSize } =
    useSelector((state) => state.machinesUi);
  const { data: floors = [], isLoading: floorsLoading, refetch: refetchFloors } = useGetFloorsQuery();
  const {
    data: machines = [],
    isLoading: machinesLoading,
    isError,
    error,
    refetch: refetchMachines,
    isFetching,
  } = useGetMachinesQuery();

  const [floorFormOpen, setFloorFormOpen] = useState(false);
  const [deletingFloor, setDeletingFloor] = useState(null);
  const [machineFormOpen, setMachineFormOpen] = useState(false);
  const [editingMachine, setEditingMachine] = useState(null);
  const [deletingMachine, setDeletingMachine] = useState(null);

  const floorNameMap = useMemo(() => {
    const map = new Map();
    for (const f of floors) {
      map.set(f.id, f.name);
    }
    return map;
  }, [floors]);

  const filteredMachines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return machines.filter((machine) => {
      const matchesSearch =
        !q ||
        machine.name.toLowerCase().includes(q) ||
        machine.id.toLowerCase().includes(q);
      const matchesFloor =
        floorFilter === 'all' ||
        (floorFilter === 'unassigned' ? !machine.floorId : machine.floorId === floorFilter);
      const matchesStatus = statusFilter === 'all' || machine.status === statusFilter;
      return matchesSearch && matchesFloor && matchesStatus;
    });
  }, [machines, searchQuery, floorFilter, statusFilter]);

  const totalFilteredMachines = filteredMachines.length;
  const totalPages = Math.max(1, Math.ceil(totalFilteredMachines / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    if (currentPage !== safePage) {
      dispatch(setCurrentPage(safePage));
    }
  }, [currentPage, safePage, dispatch]);

  const paginatedMachines = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredMachines.slice(start, start + pageSize);
  }, [filteredMachines, safePage, pageSize]);

  const selectedMachine = useMemo(
    () => machines.find((m) => m.id === selectedMachineId) || null,
    [machines, selectedMachineId]
  );

  const faultCount = useMemo(
    () => machines.filter((m) => m.status === 'fault').length,
    [machines]
  );

  function handleRefresh() {
    refetchFloors();
    refetchMachines();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          className="border-[#DCE6F3]"
          title="Machine Overview"
          description="Monitor equipment status and sensor readings across your factory floor."
          actions={
            <div className="flex flex-wrap items-center gap-2.5">
              {!machinesLoading && !isError && (
                <Badge variant={faultCount > 0 ? 'danger' : 'success'} size="lg">
                  {faultCount > 0 ? `${faultCount} Fault Detected` : 'All Systems Normal'}
                </Badge>
              )}
              <Button
                variant="secondary"
                onClick={handleRefresh}
                disabled={isFetching}
                leftIcon={<RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} aria-hidden="true" />}
              >
                Refresh
              </Button>
            </div>
          }
        />

        <DashboardSummary floors={floors} machines={machines} />

        {/* Full-Width Floor Overview */}
        <section className="glass-panel rounded-2xl p-5 flex flex-col space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-[#111827]">Floor Overview</h2>
              <p className="text-sm text-[#475569] mt-0.5">
                Factory floors and per-floor machine status distribution.
              </p>
            </div>
            <Button
              onClick={() => setFloorFormOpen(true)}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Add Floor
            </Button>
          </div>

          {floorsLoading ? (
            <LoadingState message="Loading floors..." />
          ) : floors.length === 0 ? (
            <EmptyState
              title="No factory floors configured"
              description="Create a floor to organize your machines, or assign existing unassigned machines once a floor is created."
              action={{ label: 'Add Floor', onClick: () => setFloorFormOpen(true) }}
            />
          ) : (
            <div
              data-testid="floor-overview-scroll"
              className="grid gap-4 md:grid-cols-2 max-h-[460px] overflow-y-auto overflow-x-hidden pr-1.5 pb-1 glass-scrollbar"
            >
              {floors.map((floor) => (
                <FloorCard
                  key={floor.id}
                  floor={floor}
                  onView={(id) => navigate(`/floors/${id}`)}
                  onDelete={(f) => setDeletingFloor(f)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Compact Horizontal Machine Status Distribution */}
        <MachineStatusDistribution machines={machines} />

        {/* Equipment Section */}
        <section className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-[#111827]">Equipment</h2>
              <p className="text-sm text-[#475569] mt-0.5">Machine status and sensor information.</p>
            </div>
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

          <MachineFilters
            searchQuery={searchQuery}
            floorFilter={floorFilter}
            statusFilter={statusFilter}
            floors={floors}
            onSearchChange={(value) => dispatch(setSearchQuery(value))}
            onFloorChange={(value) => dispatch(setFloorFilter(value))}
            onStatusChange={(value) => dispatch(setStatusFilter(value))}
          />

          {machinesLoading ? (
            <LoadingState message="Loading machines..." />
          ) : isError ? (
            <ErrorState
              title="Failed to load machines"
              message={error?.data?.error?.message || 'Unable to reach the monitoring API.'}
              onRetry={handleRefresh}
            />
          ) : machines.length === 0 ? (
            <EmptyState
              title="No machines available"
              description="No industrial machines are currently registered in the monitoring system."
            />
          ) : filteredMachines.length === 0 ? (
            <EmptyState
              title="No matching machines"
              description="Try adjusting your search query, floor filter, or status filter."
            />
          ) : (
            <div className="space-y-3">
              <EquipmentTable
                machines={paginatedMachines}
                floorNameMap={floorNameMap}
                onSelect={(id) => dispatch(selectMachine(id))}
                onDelete={(m) => setDeletingMachine(m)}
              />
              <Pagination
                page={safePage}
                totalPages={totalPages}
                totalItems={totalFilteredMachines}
                pageSize={pageSize}
                onPageChange={(page) => dispatch(setCurrentPage(page))}
                onPageSizeChange={(size) => dispatch(setPageSize(size))}
                itemLabel="machine"
              />
            </div>
          )}
        </section>
      </div>

      <FloorFormModal
        isOpen={floorFormOpen}
        onClose={() => setFloorFormOpen(false)}
      />

      <DeleteFloorDialog
        floor={deletingFloor}
        isOpen={Boolean(deletingFloor)}
        onClose={() => setDeletingFloor(null)}
      />

      <DeleteMachineDialog
        machine={deletingMachine}
        isOpen={Boolean(deletingMachine)}
        onClose={() => setDeletingMachine(null)}
      />

      <MachineFormModal
        isOpen={machineFormOpen}
        onClose={() => {
          setMachineFormOpen(false);
          setEditingMachine(null);
        }}
        floors={floors}
        initialMachine={editingMachine}
      />

      <MachineDetailModal
        machine={selectedMachine}
        floorName={selectedMachine?.floorId ? floorNameMap.get(selectedMachine.floorId) : null}
        isOpen={Boolean(selectedMachine)}
        onClose={() => dispatch(clearSelectedMachine())}
        onEdit={(m) => {
          dispatch(clearSelectedMachine());
          setEditingMachine(m);
          setMachineFormOpen(true);
        }}
      />
    </AppShell>
  );
}
