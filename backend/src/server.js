import { createApp } from './app.js';
import { config, logger } from './core/index.js';

const app = createApp();

const server = app.listen(config.PORT, () => {
  logger.info(
    {
      port: config.PORT,
      environment: config.NODE_ENV,
      healthEndpoint: `http://localhost:${config.PORT}${config.API_PREFIX}/health`,
    },
    'Industrial IoT Machine Monitoring Backend Started'
  );
});

function gracefulShutdown(signal) {
  logger.info({ signal }, 'Graceful shutdown initiated');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });

  setTimeout(() => {
    logger.error('Forced shutdown due to timeout');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
