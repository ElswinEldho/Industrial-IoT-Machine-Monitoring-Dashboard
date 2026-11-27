/**
 * Floor Repository Contract (Domain Abstraction).
 */
export class FloorRepository {
  async findAll() {
    throw new Error('FloorRepository.findAll() must be implemented');
  }

  async findById(_id) {
    throw new Error('FloorRepository.findById() must be implemented');
  }

  async create(_floor) {
    throw new Error('FloorRepository.create() must be implemented');
  }

  async updateById(_id, _updater) {
    throw new Error('FloorRepository.updateById() must be implemented');
  }

  async deleteById(_id) {
    throw new Error('FloorRepository.deleteById() must be implemented');
  }
}
