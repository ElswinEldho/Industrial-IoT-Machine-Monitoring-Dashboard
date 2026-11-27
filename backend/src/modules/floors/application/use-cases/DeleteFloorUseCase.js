import { ConflictError, NotFoundError } from '../../../../core/index.js';

export class DeleteFloorUseCase {
  constructor(floorRepository, machineRepository) {
    this.floorRepository = floorRepository;
    this.machineRepository = machineRepository;
  }

  async execute(id) {
    const floor = await this.floorRepository.findById(id);
    if (!floor) {
      throw new NotFoundError('Floor', id);
    }

    const assignedMachines = await this.machineRepository.findAll({ floorId: id });
    if (assignedMachines.length > 0) {
      throw new ConflictError(
        `Cannot delete floor '${floor.name}' because ${assignedMachines.length} machine(s) are still assigned to it. Reassign or remove those machines first.`,
        { floorId: id, assignedMachineCount: assignedMachines.length }
      );
    }

    await this.floorRepository.deleteById(id);
    return { id };
  }
}
