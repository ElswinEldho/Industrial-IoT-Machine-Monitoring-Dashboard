import { toMachineDto } from '../dto/MachineDto.js';

export class GetAllMachinesUseCase {
  constructor(machineRepository) {
    this.machineRepository = machineRepository;
  }

  async execute() {
    const machines = await this.machineRepository.findAll();
    return machines.map(toMachineDto);
  }
}
