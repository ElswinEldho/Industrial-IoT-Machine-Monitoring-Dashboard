import { Machine } from '../../domain/entities/Machine.js';

export const MachineMapper = {
  toDomain(record) {
    return new Machine({
      id: record.id,
      name: record.name,
      status: record.status,
      temperature: record.temperature,
      vibration: record.vibration,
      lastUpdated: record.lastUpdated,
      floorId: record.floorId ?? null,
      isAcknowledged: Boolean(record.isAcknowledged),
      acknowledgedAt: record.acknowledgedAt ? new Date(record.acknowledgedAt).toISOString() : null,
    });
  },

  toPersistence(machine) {
    const base = {
      id: machine.id,
      name: machine.name,
      status: machine.status,
      temperature: machine.temperature,
      vibration: machine.vibration,
      lastUpdated: machine.lastUpdated,
      isAcknowledged: Boolean(machine.isAcknowledged),
      acknowledgedAt: machine.acknowledgedAt ? new Date(machine.acknowledgedAt) : null,
    };
    if (machine.floorId !== null && machine.floorId !== undefined) {
      base.floorId = machine.floorId;
    }
    return base;
  },
};
