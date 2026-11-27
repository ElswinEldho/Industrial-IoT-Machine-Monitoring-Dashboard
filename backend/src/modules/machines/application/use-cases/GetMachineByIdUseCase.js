import { NotFoundError } from '../../../../core/index.js';
import { toMachineDto } from '../dto/MachineDto.js';

export class GetMachineByIdUseCase {
  constructor(machineRepository) {
    this.machineRepository = machineRepository;
  }

  async execute(id) {
    const machine = await this.machineRepository.findById(id);
    if (!machine) {
      throw new NotFoundError('Machine', id);
    }
    return toMachineDto(machine);
  }
}
