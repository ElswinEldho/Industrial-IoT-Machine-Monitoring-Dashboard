import { NotFoundError } from '../../../../core/index.js';
import { toMachineDto } from '../dto/MachineDto.js';

export class UpdateMachineStatusUseCase {
  constructor(machineRepository) {
    this.machineRepository = machineRepository;
  }

  async execute(id, status) {
    const updated = await this.machineRepository.updateById(id, (machine) => {
      machine.updateStatus(status);
    });
    if (!updated) {
      throw new NotFoundError('Machine', id);
    }

    return toMachineDto(updated);
  }
}
