import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import {
  config,
  correlationIdMiddleware,
  requestLoggerMiddleware,
  errorHandlerMiddleware,
  errorResponse,
  HttpStatus,
  ErrorCode,
} from './core/index.js';
import { healthRoutes } from './routes/healthRoutes.js';
import { createMachinesModule } from './modules/machines/index.js';

export function createApp({ machinesDataFile = config.MACHINES_DATA_FILE } = {}) {
  const app = express();

  // Security & CORS Middlewares
  app.use(helmet());
  app.use(
    cors({
      origin: config.CORS_ORIGIN,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'x-correlation-id'],
    })
  );

  // Body Parsing
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Tracing & Logging
  app.use(correlationIdMiddleware);
  app.use(requestLoggerMiddleware);

  // Health & API Routes
  app.use('/', healthRoutes);
  app.use(config.API_PREFIX, healthRoutes);

  const { router: machineRouter } = createMachinesModule({ dataFilePath: machinesDataFile });
  app.use(`${config.API_PREFIX}/machines`, machineRouter);

  // 404 Handler
  app.use((req, res) => {
    return errorResponse(res, {
      statusCode: HttpStatus.NOT_FOUND,
      code: ErrorCode.ROUTE_NOT_FOUND,
      message: `The endpoint ${req.method} ${req.originalUrl} does not exist.`,
    });
  });

  // Centralized Error Handling
  app.use(errorHandlerMiddleware);

  return app;
}
