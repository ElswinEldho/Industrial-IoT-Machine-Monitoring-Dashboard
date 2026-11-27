import { Router } from 'express';
import { validateRequest } from '../../../../core/index.js';
import {
  createMachineSchema,
  updateMachineSchema,
  updateMachineStatusSchema,
  listMachinesQuerySchema,
} from '../validators/machineValidators.js';

export function createMachineRouter(machineController) {
  const router = Router();

  router.get('/', validateRequest({ query: listMachinesQuerySchema }), machineController.getAll);
  router.get('/:id', machineController.getById);
  router.post('/', validateRequest({ body: createMachineSchema }), machineController.create);
  router.patch('/:id', validateRequest({ body: updateMachineSchema }), machineController.update);
  router.patch(
    '/:id/status',
    validateRequest({ body: updateMachineStatusSchema }),
    machineController.updateStatus
  );
  router.patch('/:id/acknowledge', machineController.acknowledgeFault);
  router.post('/:id/acknowledge', machineController.acknowledgeFault);
  router.delete('/:id', machineController.remove);

  return router;
}
