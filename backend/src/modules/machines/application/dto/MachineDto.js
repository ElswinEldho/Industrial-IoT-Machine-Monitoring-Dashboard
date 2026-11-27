export function toMachineDto(machine) {
  return {
    id: machine.id,
    name: machine.name,
    status: machine.status,
    temperature: machine.temperature,
    vibration: machine.vibration,
    lastUpdated: machine.lastUpdated,
    floorId: machine.floorId ?? null,
    isAcknowledged: Boolean(machine.isAcknowledged),
    acknowledgedAt: machine.acknowledgedAt ?? null,
  };
}
