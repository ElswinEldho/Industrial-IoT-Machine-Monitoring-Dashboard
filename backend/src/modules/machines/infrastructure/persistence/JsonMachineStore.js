import fs from 'node:fs/promises';
import path from 'node:path';

export const INITIAL_MACHINES_SEED = Object.freeze([
  {
    id: 'M-101',
    name: 'CNC Lathe 1',
    status: 'running',
    temperature: 68,
    vibration: 2.1,
    lastUpdated: '2026-07-23T09:00:00Z',
  },
  {
    id: 'M-102',
    name: 'Hydraulic Press',
    status: 'fault',
    temperature: 92,
    vibration: 6.8,
    lastUpdated: '2026-07-23T09:01:00Z',
  },
  {
    id: 'M-103',
    name: 'Conveyor Belt A',
    status: 'idle',
    temperature: 40,
    vibration: 0.3,
    lastUpdated: '2026-07-23T09:02:00Z',
  },
  {
    id: 'M-104',
    name: 'Welding Robot',
    status: 'running',
    temperature: 75,
    vibration: 3.4,
    lastUpdated: '2026-07-23T09:03:00Z',
  },
]);

/**
 * JSON File-Based Persistence Store for Machines.
 * Seeds initial machine records if the file does not yet exist.
 */
export class JsonMachineStore {
  constructor(filePath) {
    this.filePath = path.resolve(filePath);
  }

  async ensureInitialized() {
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      await fs.writeFile(this.filePath, JSON.stringify(INITIAL_MACHINES_SEED, null, 2), 'utf-8');
    }
  }

  async readAll() {
    await this.ensureInitialized();
    const raw = await fs.readFile(this.filePath, 'utf-8');
    return JSON.parse(raw);
  }

  async writeAll(records) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(records, null, 2), 'utf-8');
  }
}
