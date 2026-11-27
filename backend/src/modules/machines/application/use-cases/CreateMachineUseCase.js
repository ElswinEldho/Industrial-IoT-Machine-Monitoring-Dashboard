import { ValidationError } from '../../../../core/index.js';
import { Machine } from '../../domain/entities/Machine.js';
import { toMachineDto } from '../dto/MachineDto.js';

export class CreateMachineUseCase {
  constructor(machineRepository, floorRepository) {
    this.machineRepository = machineRepository;
    this.floorRepository = floorRepository;
  }

  async execute({ id, name, floorId, status, temperature, vibration }) {
    const floor = await this.floorRepository.findById(floorId);
    if (!floor) {
      throw new ValidationError(`Floor '${floorId}' does not exist.`, { floorId });
    }

    const machine = new Machine({
      id,
      name,
      floorId,
      status,
      temperature,
      vibration,
      lastUpdated: new Date().toISOString(),
    });

    const created = await this.machineRepository.create(machine);
    return toMachineDto(created);
  }
}
