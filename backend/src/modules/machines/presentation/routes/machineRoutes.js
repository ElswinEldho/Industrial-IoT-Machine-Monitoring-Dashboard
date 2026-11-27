import { Router } from 'express';
import { validateRequest } from '../../../../core/index.js';
import { updateMachineStatusSchema } from '../validators/machineValidators.js';

export function createMachineRouter(machineController) {
  const router = Router();

  router.get('/', machineController.getAll);
  router.get('/:id', machineController.getById);
  router.patch(
    '/:id/status',
    validateRequest({ body: updateMachineStatusSchema }),
    machineController.updateStatus
  );

  return router;
}
