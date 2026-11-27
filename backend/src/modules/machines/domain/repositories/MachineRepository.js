/**
 * Machine Repository Contract (Domain Abstraction).
 * Concrete persistence implementations live in the infrastructure layer.
 */
export class MachineRepository {
  async findAll(_filters = {}) {
    throw new Error('MachineRepository.findAll() must be implemented');
  }

  async findById(_id) {
    throw new Error('MachineRepository.findById() must be implemented');
  }

  async create(_machine) {
    throw new Error('MachineRepository.create() must be implemented');
  }

  async save(_machine) {
    throw new Error('MachineRepository.save() must be implemented');
  }

  async updateById(_id, _updater) {
    throw new Error('MachineRepository.updateById() must be implemented');
  }

  async deleteById(_id) {
    throw new Error('MachineRepository.deleteById() must be implemented');
  }
}
