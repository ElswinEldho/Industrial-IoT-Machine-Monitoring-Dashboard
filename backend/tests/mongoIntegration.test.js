import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  connectDatabase,
  disconnectDatabase,
  seedInitialMachines,
  INITIAL_MACHINES_SEED,
} from '../src/core/index.js';
import { FloorModel } from '../src/modules/floors/infrastructure/persistence/FloorModel.js';
import { MachineModel } from '../src/modules/machines/infrastructure/persistence/MachineModel.js';

const TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/plantpulse_test';

describe('MongoDB + Mongoose Integration', () => {
  let app;

  beforeAll(async () => {
    await connectDatabase(TEST_MONGODB_URI);
    app = createApp();
  });

  beforeEach(async () => {
    await FloorModel.deleteMany({});
    await MachineModel.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });

  test('seedInitialMachines seeds exactly 4 default machines in fresh DB and is idempotent on restart', async () => {
    // Preserve an existing floor record across seeding
    await FloorModel.create({
      id: 'FL-1',
      name: 'Ground Floor',
      description: 'Existing floor',
      createdAt: '2026-07-23T08:00:00Z',
    });

    const first = await seedInitialMachines();
    expect(first).toEqual({ machinesSeeded: 4 });

    const seeded = await MachineModel.find({}, { _id: 0 }).sort({ id: 1 }).lean();
    expect(seeded).toHaveLength(4);
    expect(seeded).toEqual(INITIAL_MACHINES_SEED);

    // Mutate M-102 in MongoDB and run seeding again: must NOT overwrite or duplicate!
    await request(app).patch('/api/machines/M-102/status').send({ status: 'idle' });
    const second = await seedInitialMachines();
    expect(second).toEqual({ machinesSeeded: 0 });

    const m102 = await request(app).get('/api/machines/M-102');
    expect(m102.body.data.status).toBe('idle');

    // Existing floor must remain untouched
    const floors = await FloorModel.find({}).lean();
    expect(floors).toHaveLength(1);
    expect(floors[0].id).toBe('FL-1');
  });

  test('seedInitialMachines does not seed when machines collection already has records', async () => {
    await MachineModel.create({
      id: 'M-999',
      name: 'Existing Custom Machine',
      floorId: null,
      status: 'running',
      temperature: 55,
      vibration: 1.1,
      lastUpdated: '2026-07-23T08:30:00Z',
    });

    const result = await seedInitialMachines();
    expect(result).toEqual({ machinesSeeded: 0 });

    const all = await MachineModel.find({}).lean();
    expect(all).toHaveLength(1);
    expect(all[0].id).toBe('M-999');
  });

  test('MongoDB Floor & Machine CRUD, uniqueness, floor reference integrity, and deletion rules', async () => {
    const f1 = await request(app).post('/api/floors').send({ id: 'FL-10', name: 'Floor 10', description: 'Heavy' });
    expect(f1.status).toBe(201);

    const fDup = await request(app).post('/api/floors').send({ id: 'FL-10', name: 'Dup' });
    expect(fDup.status).toBe(409);

    const mInvalidFloor = await request(app).post('/api/machines').send({
      id: 'M-900',
      name: 'Press X',
      floorId: 'FL-MISSING',
      status: 'running',
      temperature: 60,
      vibration: 1.2,
    });
    expect(mInvalidFloor.status).toBe(400);

    const m1 = await request(app).post('/api/machines').send({
      id: 'M-900',
      name: 'Press X',
      floorId: 'FL-10',
      status: 'fault',
      temperature: 90,
      vibration: 5.5,
    });
    expect(m1.status).toBe(201);

    const mDup = await request(app).post('/api/machines').send({
      id: 'M-900',
      name: 'Press Dup',
      floorId: 'FL-10',
      status: 'idle',
      temperature: 40,
      vibration: 0.5,
    });
    expect(mDup.status).toBe(409);

    const floorBlocked = await request(app).delete('/api/floors/FL-10');
    expect(floorBlocked.status).toBe(409);

    const ack = await request(app).patch('/api/machines/M-900/status').send({ status: 'idle' });
    expect(ack.status).toBe(200);
    expect(ack.body.data.status).toBe('idle');

    const delMachine = await request(app).delete('/api/machines/M-900');
    expect(delMachine.status).toBe(200);

    const delFloor = await request(app).delete('/api/floors/FL-10');
    expect(delFloor.status).toBe(200);

    const delMissingMachine = await request(app).delete('/api/machines/M-MISSING');
    expect(delMissingMachine.status).toBe(404);

    const delMissingFloor = await request(app).delete('/api/floors/FL-MISSING');
    expect(delMissingFloor.status).toBe(404);
  });

  test('Acknowledge Fault records acknowledgement without resolving fault, persists across restart, blocks duplicates/non-faults, and resets on status change', async () => {
    await request(app).post('/api/floors').send({ id: 'FL-1', name: 'Ground Floor', description: '' });
    await request(app).post('/api/machines').send({
      id: 'M-101',
      name: 'CNC Lathe 1',
      floorId: 'FL-1',
      status: 'running',
      temperature: 68,
      vibration: 2.1,
    });
    await request(app).post('/api/machines').send({
      id: 'M-102',
      name: 'Hydraulic Press',
      floorId: 'FL-1',
      status: 'fault',
      temperature: 92,
      vibration: 6.8,
    });

    // Non-faulted machine cannot be acknowledged
    const nonFaultAck = await request(app).patch('/api/machines/M-101/acknowledge');
    expect(nonFaultAck.status).toBe(400);

    // Invalid machine ID returns 404
    const missingAck = await request(app).patch('/api/machines/M-MISSING/acknowledge');
    expect(missingAck.status).toBe(404);

    // Acknowledge fault on M-102: status remains 'fault'
    const ackRes = await request(app).patch('/api/machines/M-102/acknowledge');
    expect(ackRes.status).toBe(200);
    expect(ackRes.body.data.status).toBe('fault');
    expect(ackRes.body.data.isAcknowledged).toBe(true);
    expect(ackRes.body.data.acknowledgedAt).toBeTruthy();

    // Duplicate acknowledgement returns 409 CONFLICT
    const dupAck = await request(app).patch('/api/machines/M-102/acknowledge');
    expect(dupAck.status).toBe(409);

    // Floor fault statistics remain unchanged
    const floorAfterAck = await request(app).get('/api/floors/FL-1');
    expect(floorAfterAck.body.data.faultCount).toBe(1);

    // Persists across backend restart
    const restartedApp = createApp();
    const persisted = await request(restartedApp).get('/api/machines/M-102');
    expect(persisted.body.data.status).toBe('fault');
    expect(persisted.body.data.isAcknowledged).toBe(true);

    // Changing status to idle resets acknowledgement state
    const resolved = await request(restartedApp).patch('/api/machines/M-102/status').send({ status: 'idle' });
    expect(resolved.status).toBe(200);
    expect(resolved.body.data.status).toBe('idle');
    expect(resolved.body.data.isAcknowledged).toBe(false);
    expect(resolved.body.data.acknowledgedAt).toBeNull();

    // Subsequent fault can be acknowledged again
    await request(restartedApp).patch('/api/machines/M-102/status').send({ status: 'fault' });
    const reAck = await request(restartedApp).patch('/api/machines/M-102/acknowledge');
    expect(reAck.status).toBe(200);
    expect(reAck.body.data.status).toBe('fault');
    expect(reAck.body.data.isAcknowledged).toBe(true);
  });
});
