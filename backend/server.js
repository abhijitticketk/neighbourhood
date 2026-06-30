'use strict';

require('dotenv').config();

const app = require('./app');
const { logger } = require('./src/common/utils/logger');
const { testConnection } = require('./src/config/database');
const redis = require('./src/config/redis');

const PORT = process.env.PORT || 3000;

(async () => {
  await testConnection();

  // Redis is optional in development — used for caching in later phases
  try {
    await redis.ping();
    logger.info('Redis connected');
  } catch {
    logger.warn('Redis unavailable — continuing without cache');
    redis.disconnect(); // stop all reconnect attempts
  }

  app.listen(PORT, () => {
    logger.info(`Server listening on port ${PORT} [${process.env.NODE_ENV}]`);
  });
})();

process.on('unhandledRejection', (err) => {
  logger.error({ err }, 'Unhandled promise rejection — shutting down');
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error({ err }, 'Uncaught exception — shutting down');
  process.exit(1);
});
