import { GetAllMachinesUseCase } from './application/use-cases/GetAllMachinesUseCase.js';
import { GetMachineByIdUseCase } from './application/use-cases/GetMachineByIdUseCase.js';
import { CreateMachineUseCase } from './application/use-cases/CreateMachineUseCase.js';
import { UpdateMachineUseCase } from './application/use-cases/UpdateMachineUseCase.js';
import { UpdateMachineStatusUseCase } from './application/use-cases/UpdateMachineStatusUseCase.js';
import { AcknowledgeMachineFaultUseCase } from './application/use-cases/AcknowledgeMachineFaultUseCase.js';
import { DeleteMachineUseCase } from './application/use-cases/DeleteMachineUseCase.js';
import { MachineController } from './presentation/controllers/MachineController.js';
import { createMachineRouter } from './presentation/routes/machineRoutes.js';

export { MongooseMachineRepository } from './infrastructure/repositories/MongooseMachineRepository.js';

export function createMachinesModule({ machineRepository, floorRepository }) {
  const getAllMachinesUseCase = new GetAllMachinesUseCase(machineRepository);
  const getMachineByIdUseCase = new GetMachineByIdUseCase(machineRepository);
  const createMachineUseCase = new CreateMachineUseCase(machineRepository, floorRepository);
  const updateMachineUseCase = new UpdateMachineUseCase(machineRepository, floorRepository);
  const updateMachineStatusUseCase = new UpdateMachineStatusUseCase(machineRepository);
  const acknowledgeMachineFaultUseCase = new AcknowledgeMachineFaultUseCase(machineRepository);
  const deleteMachineUseCase = new DeleteMachineUseCase(machineRepository);

  const controller = new MachineController({
    getAllMachinesUseCase,
    getMachineByIdUseCase,
    createMachineUseCase,
    updateMachineUseCase,
    updateMachineStatusUseCase,
    acknowledgeMachineFaultUseCase,
    deleteMachineUseCase,
  });

  const router = createMachineRouter(controller);

  return {
    router,
  };
}
