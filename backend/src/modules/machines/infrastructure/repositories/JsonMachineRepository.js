import { MachineRepository } from '../../domain/repositories/MachineRepository.js';
import { MachineMapper } from '../mappers/MachineMapper.js';

export class JsonMachineRepository extends MachineRepository {
  constructor(store) {
    super();
    this.store = store;
  }

  async findAll() {
    const records = await this.store.readAll();
    return records.map(MachineMapper.toDomain);
  }

  async findById(id) {
    const records = await this.store.readAll();
    const record = records.find((item) => item.id === id);
    return record ? MachineMapper.toDomain(record) : null;
  }

  async save(machine) {
    const records = await this.store.readAll();
    const index = records.findIndex((item) => item.id === machine.id);
    const persisted = MachineMapper.toPersistence(machine);

    if (index === -1) {
      records.push(persisted);
    } else {
      records[index] = persisted;
    }

    await this.store.writeAll(records);
    return MachineMapper.toDomain(persisted);
  }
}
