import { NotFoundError, ValidationError } from '../../../../core/index.js';
import { toMachineDto } from '../dto/MachineDto.js';

export class UpdateMachineUseCase {
  constructor(machineRepository, floorRepository) {
    this.machineRepository = machineRepository;
    this.floorRepository = floorRepository;
  }

  async execute(id, { name, floorId }) {
    if (floorId !== undefined && floorId !== null) {
      const floor = await this.floorRepository.findById(floorId);
      if (!floor) {
        throw new ValidationError(`Floor '${floorId}' does not exist.`, { floorId });
      }
    }

    const updated = await this.machineRepository.updateById(id, (machine) => {
      machine.updateDetails({ name, floorId });
    });

    if (!updated) {
      throw new NotFoundError('Machine', id);
    }

    return toMachineDto(updated);
  }
}
