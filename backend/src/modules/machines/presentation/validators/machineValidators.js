import { z } from 'zod';
import { MACHINE_STATUSES } from '../../domain/entities/Machine.js';

export const updateMachineStatusSchema = z
  .object({
    status: z.enum(MACHINE_STATUSES, {
      errorMap: () => ({
        message: `Status must be one of: ${MACHINE_STATUSES.join(', ')}.`,
      }),
    }),
  })
  .strict();

export const createMachineSchema = z
  .object({
    id: z.string().trim().min(1, 'Machine ID is required'),
    name: z.string().trim().min(1, 'Machine name is required'),
    floorId: z.string().trim().min(1, 'Floor assignment is required'),
    status: z.enum(MACHINE_STATUSES, {
      errorMap: () => ({
        message: `Status must be one of: ${MACHINE_STATUSES.join(', ')}.`,
      }),
    }),
    temperature: z.coerce.number().finite('Temperature must be a valid number'),
    vibration: z.coerce.number().finite('Vibration must be a valid number'),
  })
  .strict();

export const updateMachineSchema = z
  .object({
    name: z.string().trim().min(1, 'Machine name cannot be empty').optional(),
    floorId: z.union([z.string().trim().min(1), z.null()]).optional(),
  })
  .strict()
  .refine((data) => data.name !== undefined || data.floorId !== undefined, {
    message: 'At least one field (name or floorId) must be provided.',
  });

export const listMachinesQuerySchema = z.object({
  floorId: z.string().trim().min(1).optional(),
  status: z.enum(MACHINE_STATUSES).optional(),
});
