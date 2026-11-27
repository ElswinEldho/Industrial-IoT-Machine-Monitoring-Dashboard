import { toMachineDto } from '../dto/MachineDto.js';

export class GetAllMachinesUseCase {
  constructor(machineRepository) {
    this.machineRepository = machineRepository;
  }

  async execute(filters = {}) {
    const machines = await this.machineRepository.findAll(filters);
    return machines.map(toMachineDto);
  }
}
