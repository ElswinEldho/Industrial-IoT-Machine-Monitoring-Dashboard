import { toFloorDto } from '../dto/FloorDto.js';

export class GetAllFloorsUseCase {
  constructor(floorRepository, machineRepository) {
    this.floorRepository = floorRepository;
    this.machineRepository = machineRepository;
  }

  async execute() {
    const [floors, machines] = await Promise.all([
      this.floorRepository.findAll(),
      this.machineRepository.findAll(),
    ]);

    return floors.map((floor) => {
      const floorMachines = machines.filter((m) => m.floorId === floor.id);
      return toFloorDto(floor, floorMachines);
    });
  }
}
