import { NotFoundError } from '../../../../core/index.js';
import { toFloorDto } from '../dto/FloorDto.js';

export class GetFloorByIdUseCase {
  constructor(floorRepository, machineRepository) {
    this.floorRepository = floorRepository;
    this.machineRepository = machineRepository;
  }

  async execute(id) {
    const floor = await this.floorRepository.findById(id);
    if (!floor) {
      throw new NotFoundError('Floor', id);
    }
    const machines = await this.machineRepository.findAll({ floorId: id });
    return toFloorDto(floor, machines);
  }
}
