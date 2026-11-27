import { NotFoundError } from '../../../../core/index.js';
import { toMachineDto } from '../dto/MachineDto.js';

export class AcknowledgeMachineFaultUseCase {
  constructor(machineRepository) {
    this.machineRepository = machineRepository;
  }

  async execute(id) {
    const updated = await this.machineRepository.updateById(id, (machine) => {
      machine.acknowledgeFault();
    });
    if (!updated) {
      throw new NotFoundError('Machine', id);
    }

    return toMachineDto(updated);
  }
}
