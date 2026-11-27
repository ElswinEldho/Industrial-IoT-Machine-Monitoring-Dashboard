import { NotFoundError } from '../../../../core/index.js';

export class DeleteMachineUseCase {
  constructor(machineRepository) {
    this.machineRepository = machineRepository;
  }

  async execute(id) {
    const deleted = await this.machineRepository.deleteById(id);
    if (!deleted) {
      throw new NotFoundError('Machine', id);
    }
    return { id };
  }
}
