import { ConflictError } from '../../../../core/index.js';
import { MachineRepository } from '../../domain/repositories/MachineRepository.js';
import { MachineMapper } from '../mappers/MachineMapper.js';
import { MachineModel } from '../persistence/MachineModel.js';

export class MongooseMachineRepository extends MachineRepository {
  async findAll({ floorId, status } = {}) {
    const query = {};
    if (floorId !== undefined) {
      query.floorId = floorId === 'unassigned' ? null : floorId;
    }
    if (status !== undefined) {
      query.status = status;
    }

    const docs = await MachineModel.find(query).sort({ id: 1 }).lean();
    return docs.map(MachineMapper.toDomain);
  }

  async findById(id) {
    const doc = await MachineModel.findOne({ id }).lean();
    return doc ? MachineMapper.toDomain(doc) : null;
  }

  async create(machine) {
    try {
      const persisted = MachineMapper.toPersistence(machine);
      const created = await MachineModel.create({
        ...persisted,
        floorId: machine.floorId ?? null,
      });
      return MachineMapper.toDomain(created.toObject());
    } catch (err) {
      if (err?.code === 11000) {
        throw new ConflictError(`Machine with ID '${machine.id}' already exists.`);
      }
      throw err;
    }
  }

  async save(machine) {
    const persisted = MachineMapper.toPersistence(machine);
    const updated = await MachineModel.findOneAndUpdate(
      { id: machine.id },
      { $set: { ...persisted, floorId: machine.floorId ?? null } },
      { upsert: true, new: true, lean: true }
    );
    return MachineMapper.toDomain(updated);
  }

  async updateById(id, updater) {
    const doc = await MachineModel.findOne({ id });
    if (!doc) {
      return null;
    }

    const domainEntity = MachineMapper.toDomain(doc.toObject());
    updater(domainEntity);
    const persisted = MachineMapper.toPersistence(domainEntity);

    doc.name = persisted.name;
    doc.status = persisted.status;
    doc.temperature = persisted.temperature;
    doc.vibration = persisted.vibration;
    doc.lastUpdated = persisted.lastUpdated;
    doc.floorId = domainEntity.floorId ?? null;
    doc.isAcknowledged = persisted.isAcknowledged;
    doc.acknowledgedAt = persisted.acknowledgedAt;
    await doc.save();

    return MachineMapper.toDomain(doc.toObject());
  }

  async deleteById(id) {
    const result = await MachineModel.deleteOne({ id });
    return result.deletedCount > 0;
  }
}
