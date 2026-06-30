'use strict';

const mysql = require('mysql2/promise');
const config = require('./index');
const { logger } = require('../common/utils/logger');

const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  database: config.db.database,
  user: config.db.user,
  password: config.db.password,
  connectionLimit: config.db.connectionLimit,
  waitForConnections: true,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  timezone: '+00:00',
});

const testConnection = async () => {
  const conn = await pool.getConnection();
  logger.info('MySQL connection pool initialized');
  conn.release();
};

module.exports = { pool, testConnection };
