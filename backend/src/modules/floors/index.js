import { CreateFloorUseCase } from './application/use-cases/CreateFloorUseCase.js';
import { GetAllFloorsUseCase } from './application/use-cases/GetAllFloorsUseCase.js';
import { GetFloorByIdUseCase } from './application/use-cases/GetFloorByIdUseCase.js';
import { UpdateFloorUseCase } from './application/use-cases/UpdateFloorUseCase.js';
import { DeleteFloorUseCase } from './application/use-cases/DeleteFloorUseCase.js';
import { FloorController } from './presentation/controllers/FloorController.js';
import { createFloorRouter } from './presentation/routes/floorRoutes.js';

export { MongooseFloorRepository } from './infrastructure/repositories/MongooseFloorRepository.js';

export function createFloorsModule({ floorRepository, machineRepository }) {
  const createFloorUseCase = new CreateFloorUseCase(floorRepository);
  const getAllFloorsUseCase = new GetAllFloorsUseCase(floorRepository, machineRepository);
  const getFloorByIdUseCase = new GetFloorByIdUseCase(floorRepository, machineRepository);
  const updateFloorUseCase = new UpdateFloorUseCase(floorRepository, machineRepository);
  const deleteFloorUseCase = new DeleteFloorUseCase(floorRepository, machineRepository);

  const controller = new FloorController({
    createFloorUseCase,
    getAllFloorsUseCase,
    getFloorByIdUseCase,
    updateFloorUseCase,
    deleteFloorUseCase,
  });

  const router = createFloorRouter(controller);

  return {
    router,
  };
}
