import { z } from 'zod';

export const createFloorSchema = z
  .object({
    id: z.string().trim().min(1, 'Floor ID is required'),
    name: z.string().trim().min(1, 'Floor name is required'),
    description: z.string().trim().optional().default(''),
  })
  .strict();

export const updateFloorSchema = z
  .object({
    name: z.string().trim().min(1, 'Floor name is required').optional(),
    description: z.string().trim().optional(),
  })
  .strict()
  .refine((data) => data.name !== undefined || data.description !== undefined, {
    message: 'At least one field (name or description) must be provided.',
  });
