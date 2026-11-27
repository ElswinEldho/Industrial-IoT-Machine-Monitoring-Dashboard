import { logger } from '../logging/logger.js';
import { MachineModel } from '../../modules/machines/infrastructure/persistence/MachineModel.js';

export const INITIAL_MACHINES_SEED = Object.freeze([
  Object.freeze({
    id: 'M-101',
    name: 'CNC Lathe 1',
    floorId: null,
    status: 'running',
    temperature: 68,
    vibration: 2.1,
    lastUpdated: '2026-07-23T09:00:00Z',
    isAcknowledged: false,
    acknowledgedAt: null,
  }),
  Object.freeze({
    id: 'M-102',
    name: 'Hydraulic Press',
    floorId: null,
    status: 'fault',
    temperature: 92,
    vibration: 6.8,
    lastUpdated: '2026-07-23T09:01:00Z',
    isAcknowledged: false,
    acknowledgedAt: null,
  }),
  Object.freeze({
    id: 'M-103',
    name: 'Conveyor Belt A',
    floorId: null,
    status: 'idle',
    temperature: 40,
    vibration: 0.3,
    lastUpdated: '2026-07-23T09:02:00Z',
    isAcknowledged: false,
    acknowledgedAt: null,
  }),
  Object.freeze({
    id: 'M-104',
    name: 'Welding Robot',
    floorId: null,
    status: 'running',
    temperature: 75,
    vibration: 3.4,
    lastUpdated: '2026-07-23T09:03:00Z',
    isAcknowledged: false,
    acknowledgedAt: null,
  }),
]);

/**
 * Idempotent startup seeding for the MongoDB machines collection.
 * Seeds the four default machines only when the collection is empty,
 * and never overwrites or deletes existing machine or floor records.
 */
export async function seedInitialMachines() {
  const existingMachinesCount = await MachineModel.countDocuments();
  if (existingMachinesCount > 0) {
    logger.info({ machinesSeeded: 0 }, 'MongoDB initial machine seed skipped (collection not empty)');
    return { machinesSeeded: 0 };
  }

  let machinesSeeded = 0;
  for (const machine of INITIAL_MACHINES_SEED) {
    const res = await MachineModel.updateOne(
      { id: machine.id },
      { $setOnInsert: machine },
      { upsert: true }
    );
    if (res.upsertedCount > 0) {
      machinesSeeded += 1;
    }
  }

  logger.info({ machinesSeeded }, 'MongoDB initial machine seed complete');
  return { machinesSeeded };
}
