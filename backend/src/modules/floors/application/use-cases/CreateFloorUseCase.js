import { Floor } from '../../domain/entities/Floor.js';
import { toFloorDto } from '../dto/FloorDto.js';

export class CreateFloorUseCase {
  constructor(floorRepository) {
    this.floorRepository = floorRepository;
  }

  async execute({ id, name, description = '' }) {
    const floor = new Floor({
      id,
      name,
      description,
      createdAt: new Date().toISOString(),
    });
    const created = await this.floorRepository.create(floor);
    return toFloorDto(created, []);
  }
}
