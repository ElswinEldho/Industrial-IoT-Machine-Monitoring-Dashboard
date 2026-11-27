import { SearchInput, Select } from '@/components/ui';

export function MachineFilters({ searchQuery, statusFilter, onSearchChange, onStatusChange }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="w-full sm:max-w-xs">
        <SearchInput
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search machines by name..."
          aria-label="Search machines by name"
        />
      </div>
      <div className="w-full sm:w-48">
        <Select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by operating status"
        >
          <option value="all">All Statuses</option>
          <option value="running">Running</option>
          <option value="idle">Idle</option>
          <option value="fault">Fault</option>
        </Select>
      </div>
    </div>
  );
}
