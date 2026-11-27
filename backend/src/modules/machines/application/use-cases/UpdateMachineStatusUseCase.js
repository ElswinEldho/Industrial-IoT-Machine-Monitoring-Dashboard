import { NotFoundError } from '../../../../core/index.js';
import { toMachineDto } from '../dto/MachineDto.js';

export class UpdateMachineStatusUseCase {
  constructor(machineRepository) {
    this.machineRepository = machineRepository;
  }

  async execute(id, status) {
    const machine = await this.machineRepository.findById(id);
    if (!machine) {
      throw new NotFoundError('Machine', id);
    }

    machine.updateStatus(status);
    const updated = await this.machineRepository.save(machine);
    return toMachineDto(updated);
  }
}
