export function computeFloorStats(machines = []) {
  return {
    totalMachines: machines.length,
    runningCount: machines.filter((m) => m.status === 'running').length,
    idleCount: machines.filter((m) => m.status === 'idle').length,
    faultCount: machines.filter((m) => m.status === 'fault').length,
  };
}

export function toFloorDto(floor, machines = []) {
  const stats = computeFloorStats(machines);
  return {
    id: floor.id,
    name: floor.name,
    description: floor.description,
    createdAt: floor.createdAt,
    ...stats,
  };
}
