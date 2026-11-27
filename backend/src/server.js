import {
  createApp,
} from './app.js';
import {
  config,
  logger,
  connectDatabase,
  disconnectDatabase,
  seedInitialMachines,
} from './core/index.js';

async function bootstrap() {
  try {
    await connectDatabase(config.MONGODB_URI);
    await seedInitialMachines();

    const app = createApp();
    const server = app.listen(config.PORT, () => {
      logger.info(
        {
          port: config.PORT,
          environment: config.NODE_ENV,
          healthEndpoint: `http://localhost:${config.PORT}${config.API_PREFIX}/health`,
        },
        'PlantPulse Backend Server Started'
      );
    });

    async function gracefulShutdown(signal) {
      logger.info({ signal }, 'Graceful shutdown initiated');
      server.close(async () => {
        logger.info('HTTP server closed');
        try {
          await disconnectDatabase();
          process.exit(0);
        } catch (err) {
          logger.error({ err }, 'Error during database disconnection');
          process.exit(1);
        }
      });

      setTimeout(() => {
        logger.error('Forced shutdown due to timeout');
        process.exit(1);
      }, 10000);
    }

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  } catch (err) {
    logger.error({ err }, 'Failed to start backend server');
    process.exit(1);
  }
}

bootstrap();
