import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  connectDatabase,
  disconnectDatabase,
  seedInitialMachines,
} from '../src/core/index.js';
import { FloorModel } from '../src/modules/floors/infrastructure/persistence/FloorModel.js';
import { MachineModel } from '../src/modules/machines/infrastructure/persistence/MachineModel.js';

const TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/plantpulse_test';

describe('Backend Core & Machines Module', () => {
  let app;

  beforeAll(async () => {
    await connectDatabase(TEST_MONGODB_URI);
    app = createApp();
  });

  beforeEach(async () => {
    await FloorModel.deleteMany({});
    await MachineModel.deleteMany({});
    await seedInitialMachines();
  });

  afterAll(async () => {
    await disconnectDatabase();
  });

  test('GET /api/health returns healthy envelope with correlationId', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.headers['x-correlation-id']).toBeDefined();
  });

  test('GET /api/machines returns all 4 seeded machines with exact initial data', async () => {
    const res = await request(app).get('/api/machines');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual([
      {
        id: 'M-101',
        name: 'CNC Lathe 1',
        status: 'running',
        temperature: 68,
        vibration: 2.1,
        lastUpdated: '2026-07-23T09:00:00Z',
        floorId: null,
        isAcknowledged: false,
        acknowledgedAt: null,
      },
      {
        id: 'M-102',
        name: 'Hydraulic Press',
        status: 'fault',
        temperature: 92,
        vibration: 6.8,
        lastUpdated: '2026-07-23T09:01:00Z',
        floorId: null,
        isAcknowledged: false,
        acknowledgedAt: null,
      },
      {
        id: 'M-103',
        name: 'Conveyor Belt A',
        status: 'idle',
        temperature: 40,
        vibration: 0.3,
        lastUpdated: '2026-07-23T09:02:00Z',
        floorId: null,
        isAcknowledged: false,
        acknowledgedAt: null,
      },
      {
        id: 'M-104',
        name: 'Welding Robot',
        status: 'running',
        temperature: 75,
        vibration: 3.4,
        lastUpdated: '2026-07-23T09:03:00Z',
        floorId: null,
        isAcknowledged: false,
        acknowledgedAt: null,
      },
    ]);
  });

  test('GET /api/machines returns empty array when persisted collection is empty', async () => {
    await MachineModel.deleteMany({});
    const res = await request(app).get('/api/machines');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  test('GET /api/machines/:id returns machine or 404 when not found', async () => {
    const found = await request(app).get('/api/machines/M-102');
    expect(found.status).toBe(200);
    expect(found.body.data.name).toBe('Hydraulic Press');

    const missing = await request(app).get('/api/machines/M-999');
    expect(missing.status).toBe(404);
    expect(missing.body.success).toBe(false);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });

  test('PATCH /api/machines/:id/status updates status and lastUpdated, and validates all invalid inputs', async () => {
    const updated = await request(app)
      .patch('/api/machines/M-102/status')
      .send({ status: 'idle' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('idle');
    expect(updated.body.data.lastUpdated).not.toBe('2026-07-23T09:01:00Z');

    const invalidInputs = [
      { status: 'broken' },
      { status: null },
      { status: 123 },
      { status: true },
      { status: 'idle', extra: 'not-allowed' },
      {},
      ['idle'],
    ];

    for (const payload of invalidInputs) {
      const res = await request(app)
        .patch('/api/machines/M-102/status')
        .send(payload);
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    }

    const missingMachine = await request(app)
      .patch('/api/machines/M-999/status')
      .send({ status: 'idle' });
    expect(missingMachine.status).toBe(404);
    expect(missingMachine.body.error.code).toBe('NOT_FOUND');
  });

  test('PATCH with malformed JSON body returns 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .patch('/api/machines/M-102/status')
      .set('Content-Type', 'application/json')
      .send('{"status": "idle"');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('MongoDB persistence survives backend restart without resetting acknowledged status', async () => {
    const ack = await request(app)
      .patch('/api/machines/M-102/status')
      .send({ status: 'idle' });
    expect(ack.status).toBe(200);

    await seedInitialMachines();
    const restartedApp = createApp();
    const afterRestart = await request(restartedApp).get('/api/machines/M-102');
    expect(afterRestart.status).toBe(200);
    expect(afterRestart.body.data.status).toBe('idle');
    expect(afterRestart.body.data.lastUpdated).toBe(ack.body.data.lastUpdated);
  });

  test('Concurrent status updates to different machines do not lose updates', async () => {
    const [res1, res2] = await Promise.all([
      request(app).patch('/api/machines/M-102/status').send({ status: 'idle' }),
      request(app).patch('/api/machines/M-103/status').send({ status: 'running' }),
    ]);

    expect(res1.status).toBe(200);
    expect(res2.status).toBe(200);

    const all = await request(app).get('/api/machines');
    const m102 = all.body.data.find((m) => m.id === 'M-102');
    const m103 = all.body.data.find((m) => m.id === 'M-103');
    expect(m102.status).toBe('idle');
    expect(m103.status).toBe('running');
  });

  test('Unknown route returns consistent 404 JSON error response', async () => {
    const res = await request(app).get('/api/unknown-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
  });
});
