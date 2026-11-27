import { NotFoundError } from '../../../../core/index.js';
import { toFloorDto } from '../dto/FloorDto.js';

export class UpdateFloorUseCase {
  constructor(floorRepository, machineRepository) {
    this.floorRepository = floorRepository;
    this.machineRepository = machineRepository;
  }

  async execute(id, { name, description }) {
    const updated = await this.floorRepository.updateById(id, (floor) => {
      floor.updateDetails({ name, description });
    });
    if (!updated) {
      throw new NotFoundError('Floor', id);
    }
    const machines = await this.machineRepository.findAll({ floorId: id });
    return toFloorDto(updated, machines);
  }
}
