import mongoose from 'mongoose';
import { config } from '../config/index.js';
import { logger } from '../logging/logger.js';

export async function connectDatabase(uri = config.MONGODB_URI) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  await mongoose.connect(uri);
  logger.info(
    { host: mongoose.connection.host, database: mongoose.connection.name },
    'Connected to MongoDB'
  );
  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info('Disconnected from MongoDB');
  }
}

export function checkDatabaseHealth() {
  const state = mongoose.connection.readyState;
  return {
    status: state === 1 ? 'up' : 'down',
    readyState: state,
  };
}
