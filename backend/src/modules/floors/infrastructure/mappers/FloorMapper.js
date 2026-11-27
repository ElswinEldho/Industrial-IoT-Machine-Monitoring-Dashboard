import { Floor } from '../../domain/entities/Floor.js';

export const FloorMapper = {
  toDomain(record) {
    return new Floor({
      id: record.id,
      name: record.name,
      description: record.description ?? '',
      createdAt: record.createdAt,
    });
  },

  toPersistence(floor) {
    return {
      id: floor.id,
      name: floor.name,
      description: floor.description,
      createdAt: floor.createdAt,
    };
  },
};
