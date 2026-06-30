'use strict';

const Redis = require('ioredis');
const config = require('./index');
const { logger } = require('../common/utils/logger');

const redis = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password || undefined,
  // Stop retrying after 3 attempts in dev — Redis is optional until caching phase
  retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 2000)),
  maxRetriesPerRequest: 1,
  lazyConnect: true,
  enableOfflineQueue: false,
});

redis.on('ready', () => logger.info('Redis ready'));
redis.on('error', () => {}); // handled in server.js startup check
redis.on('reconnecting', () => {});

module.exports = redis;
