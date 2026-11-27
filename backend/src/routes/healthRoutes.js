import { Router } from 'express';
import { successResponse } from '../core/index.js';

export const healthRoutes = Router();

healthRoutes.get('/health', (_req, res) => {
  return successResponse(res, {
    message: 'Service is healthy',
    data: {
      status: 'ok',
      uptimeSeconds: Math.floor(process.uptime()),
    },
  });
});
