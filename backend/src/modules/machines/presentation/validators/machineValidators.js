import { z } from 'zod';
import { MACHINE_STATUSES } from '../../domain/entities/Machine.js';

export const updateMachineStatusSchema = z.object({
  status: z.enum(MACHINE_STATUSES, {
    errorMap: () => ({
      message: `Status must be one of: ${MACHINE_STATUSES.join(', ')}.`,
    }),
  }),
});
