import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Backend Core & Machines Module', () => {
  let tmpDir;
  let dataFile;
  let app;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'iot-machines-test-'));
    dataFile = path.join(tmpDir, 'machines.json');
    app = createApp({ machinesDataFile: dataFile });
  });

  afterEach(async () => {
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  test('GET /api/health returns healthy envelope with correlationId', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.headers['x-correlation-id']).toBeDefined();
  });

  test('GET /api/machines returns all 4 seeded machines', async () => {
    const res = await request(app).get('/api/machines');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(4);
    expect(res.body.data[0].id).toBe('M-101');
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

  test('PATCH /api/machines/:id/status updates status and lastUpdated, and validates input', async () => {
    const updated = await request(app)
      .patch('/api/machines/M-102/status')
      .send({ status: 'idle' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('idle');
    expect(updated.body.data.lastUpdated).not.toBe('2026-07-23T09:01:00Z');

    const invalid = await request(app)
      .patch('/api/machines/M-102/status')
      .send({ status: 'broken' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR');

    const missing = await request(app)
      .patch('/api/machines/M-999/status')
      .send({ status: 'idle' });
    expect(missing.status).toBe(404);
  });
});
