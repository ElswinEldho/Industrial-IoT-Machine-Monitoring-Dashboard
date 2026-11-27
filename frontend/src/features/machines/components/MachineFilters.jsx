import { SearchInput, Select } from '@/components/ui';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All Machines' },
  { value: 'running', label: 'Running' },
  { value: 'idle', label: 'Idle' },
  { value: 'fault', label: 'Fault' },
];

export function MachineFilters({
  searchQuery,
  floorFilter = 'all',
  statusFilter,
  floors = [],
  showFloorFilter = true,
  onSearchChange,
  onFloorChange,
  onStatusChange,
}) {
  const floorOptions = [
    { value: 'all', label: 'All Floors' },
    { value: 'unassigned', label: 'Unassigned' },
    ...floors.map((f) => ({ value: f.id, label: f.name })),
  ];

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="w-full lg:max-w-sm">
        <SearchInput
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search machines by name or ID..."
          aria-label="Search machines by name"
        />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {showFloorFilter && onFloorChange && (
          <div className="w-full sm:w-48">
            <Select
              name="floorFilter"
              value={floorFilter}
              onChange={(e) => onFloorChange(e.target.value)}
              options={floorOptions}
              aria-label="Filter by floor"
            />
          </div>
        )}
        <div className="w-full sm:w-48">
          <Select
            name="statusFilter"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            options={STATUS_OPTIONS}
            aria-label="Filter by operating status"
          />
        </div>
      </div>
    </div>
  );
}
