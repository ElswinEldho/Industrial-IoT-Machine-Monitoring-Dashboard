import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase, seedInitialMachines } from '../src/core/index.js';
import { FloorModel } from '../src/modules/floors/infrastructure/persistence/FloorModel.js';
import { MachineModel } from '../src/modules/machines/infrastructure/persistence/MachineModel.js';

const TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017/plantpulse_test';

describe('Floors & Machine Management Integration', () => {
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

  test('Floor creation, duplicate ID rejection, listing, retrieval, and update', async () => {
    const created = await request(app)
      .post('/api/floors')
      .send({ id: 'FL-1', name: 'Assembly Floor 1', description: 'Main assembly line' });
    expect(created.status).toBe(201);
    expect(created.body.data.id).toBe('FL-1');
    expect(created.body.data.totalMachines).toBe(0);

    const dup = await request(app)
      .post('/api/floors')
      .send({ id: 'FL-1', name: 'Duplicate Floor' });
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe('CONFLICT');

    const list = await request(app).get('/api/floors');
    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);

    const single = await request(app).get('/api/floors/FL-1');
    expect(single.status).toBe(200);
    expect(single.body.data.name).toBe('Assembly Floor 1');

    const missing = await request(app).get('/api/floors/FL-999');
    expect(missing.status).toBe(404);

    const updated = await request(app)
      .patch('/api/floors/FL-1')
      .send({ name: 'Assembly Floor 1A', description: 'Updated desc' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.name).toBe('Assembly Floor 1A');
  });

  test('Machine creation, duplicate ID, invalid floor assignment, filtering, reassignment, and deletion', async () => {
    await request(app).post('/api/floors').send({ id: 'FL-1', name: 'Floor 1' });
    await request(app).post('/api/floors').send({ id: 'FL-2', name: 'Floor 2' });

    const invalidFloor = await request(app).post('/api/machines').send({
      id: 'M-201',
      name: 'Laser Cutter',
      floorId: 'FL-NONE',
      status: 'running',
      temperature: 55,
      vibration: 1.4,
    });
    expect(invalidFloor.status).toBe(400);
    expect(invalidFloor.body.error.code).toBe('VALIDATION_ERROR');

    const created = await request(app).post('/api/machines').send({
      id: 'M-201',
      name: 'Laser Cutter',
      floorId: 'FL-1',
      status: 'running',
      temperature: 55,
      vibration: 1.4,
    });
    expect(created.status).toBe(201);
    expect(created.body.data.floorId).toBe('FL-1');

    const dupMachine = await request(app).post('/api/machines').send({
      id: 'M-201',
      name: 'Duplicate',
      floorId: 'FL-1',
      status: 'idle',
      temperature: 40,
      vibration: 0.5,
    });
    expect(dupMachine.status).toBe(409);

    // Floor summary reflects assigned machine
    const floor1 = await request(app).get('/api/floors/FL-1');
    expect(floor1.body.data.totalMachines).toBe(1);
    expect(floor1.body.data.runningCount).toBe(1);

    // Filter by floor and status
    const byFloor = await request(app).get('/api/machines?floorId=FL-1');
    expect(byFloor.body.data).toHaveLength(1);
    expect(byFloor.body.data[0].id).toBe('M-201');

    const byStatus = await request(app).get('/api/machines?status=fault');
    expect(byStatus.body.data).toHaveLength(1);
    expect(byStatus.body.data[0].id).toBe('M-102');

    // Deletion of non-empty floor is blocked
    const blockedDelete = await request(app).delete('/api/floors/FL-1');
    expect(blockedDelete.status).toBe(409);
    expect(blockedDelete.body.error.code).toBe('CONFLICT');

    // Reassign machine to FL-2
    const reassigned = await request(app)
      .patch('/api/machines/M-201')
      .send({ name: 'Laser Cutter Pro', floorId: 'FL-2' });
    expect(reassigned.status).toBe(200);
    expect(reassigned.body.data.floorId).toBe('FL-2');

    // Now FL-1 is empty and can be deleted
    const deletedFloor = await request(app).delete('/api/floors/FL-1');
    expect(deletedFloor.status).toBe(200);

    // Delete machine
    const deletedMachine = await request(app).delete('/api/machines/M-201');
    expect(deletedMachine.status).toBe(200);

    // Persistence across restart
    const restartedApp = createApp();
    const floorsAfter = await request(restartedApp).get('/api/floors');
    expect(floorsAfter.body.data).toHaveLength(1);
    expect(floorsAfter.body.data[0].id).toBe('FL-2');
  });
});
