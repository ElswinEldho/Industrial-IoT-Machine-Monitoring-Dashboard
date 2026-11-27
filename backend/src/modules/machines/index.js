import { config } from '../../core/index.js';
import { JsonMachineStore } from './infrastructure/persistence/JsonMachineStore.js';
import { JsonMachineRepository } from './infrastructure/repositories/JsonMachineRepository.js';
import { GetAllMachinesUseCase } from './application/use-cases/GetAllMachinesUseCase.js';
import { GetMachineByIdUseCase } from './application/use-cases/GetMachineByIdUseCase.js';
import { UpdateMachineStatusUseCase } from './application/use-cases/UpdateMachineStatusUseCase.js';
import { MachineController } from './presentation/controllers/MachineController.js';
import { createMachineRouter } from './presentation/routes/machineRoutes.js';

export function createMachinesModule({ dataFilePath = config.MACHINES_DATA_FILE } = {}) {
  const store = new JsonMachineStore(dataFilePath);
  const repository = new JsonMachineRepository(store);

  const getAllMachinesUseCase = new GetAllMachinesUseCase(repository);
  const getMachineByIdUseCase = new GetMachineByIdUseCase(repository);
  const updateMachineStatusUseCase = new UpdateMachineStatusUseCase(repository);

  const controller = new MachineController({
    getAllMachinesUseCase,
    getMachineByIdUseCase,
    updateMachineStatusUseCase,
  });

  const router = createMachineRouter(controller);

  return {
    router,
    repository,
  };
}

export const { router: machineRouter } = createMachinesModule();
