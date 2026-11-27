import { ConflictError } from '../../../../core/index.js';
import { FloorRepository } from '../../domain/repositories/FloorRepository.js';
import { FloorMapper } from '../mappers/FloorMapper.js';
import { FloorModel } from '../persistence/FloorModel.js';

export class MongooseFloorRepository extends FloorRepository {
  async findAll() {
    const docs = await FloorModel.find().sort({ createdAt: 1, id: 1 }).lean();
    return docs.map(FloorMapper.toDomain);
  }

  async findById(id) {
    const doc = await FloorModel.findOne({ id }).lean();
    return doc ? FloorMapper.toDomain(doc) : null;
  }

  async create(floor) {
    try {
      const created = await FloorModel.create(FloorMapper.toPersistence(floor));
      return FloorMapper.toDomain(created.toObject());
    } catch (err) {
      if (err?.code === 11000) {
        throw new ConflictError(`Floor with ID '${floor.id}' already exists.`);
      }
      throw err;
    }
  }

  async updateById(id, updater) {
    const doc = await FloorModel.findOne({ id });
    if (!doc) {
      return null;
    }

    const entity = FloorMapper.toDomain(doc.toObject());
    updater(entity);
    const persisted = FloorMapper.toPersistence(entity);

    doc.name = persisted.name;
    doc.description = persisted.description;
    await doc.save();

    return FloorMapper.toDomain(doc.toObject());
  }

  async deleteById(id) {
    const result = await FloorModel.deleteOne({ id });
    return result.deletedCount > 0;
  }
}
