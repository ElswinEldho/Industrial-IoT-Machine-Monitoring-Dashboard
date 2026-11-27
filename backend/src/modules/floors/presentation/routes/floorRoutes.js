import { Router } from 'express';
import { validateRequest } from '../../../../core/index.js';
import { createFloorSchema, updateFloorSchema } from '../validators/floorValidators.js';

export function createFloorRouter(floorController) {
  const router = Router();

  router.get('/', floorController.getAll);
  router.get('/:id', floorController.getById);
  router.post('/', validateRequest({ body: createFloorSchema }), floorController.create);
  router.patch('/:id', validateRequest({ body: updateFloorSchema }), floorController.update);
  router.delete('/:id', floorController.remove);

  return router;
}
