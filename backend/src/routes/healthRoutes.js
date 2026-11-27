import { Router } from 'express';
import { successResponse, checkDatabaseHealth } from '../core/index.js';

export const healthRoutes = Router();

healthRoutes.get('/health', (_req, res) => {
  const db = checkDatabaseHealth();
  return successResponse(res, {
    message: 'Service is healthy',
    data: {
      status: 'ok',
      database: db.status,
      uptimeSeconds: Math.floor(process.uptime()),
    },
  });
});
