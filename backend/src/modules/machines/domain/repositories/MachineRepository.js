/**
 * Machine Repository Contract (Domain Abstraction).
 * Concrete persistence implementations live in the infrastructure layer.
 */
export class MachineRepository {
  async findAll() {
    throw new Error('MachineRepository.findAll() must be implemented');
  }

  async findById(_id) {
    throw new Error('MachineRepository.findById() must be implemented');
  }

  async save(_machine) {
    throw new Error('MachineRepository.save() must be implemented');
  }
}
