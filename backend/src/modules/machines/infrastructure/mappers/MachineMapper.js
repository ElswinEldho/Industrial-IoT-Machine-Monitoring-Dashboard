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
    });
  },

  toPersistence(machine) {
    return {
      id: machine.id,
      name: machine.name,
      status: machine.status,
      temperature: machine.temperature,
      vibration: machine.vibration,
      lastUpdated: machine.lastUpdated,
    };
  },
};
