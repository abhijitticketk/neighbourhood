'use strict';

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const pinoHttp = require('pino-http');
const rateLimit = require('express-rate-limit');

const { logger } = require('./src/common/utils/logger');
const errorHandler = require('./src/common/middleware/errorHandler');
const notFound = require('./src/common/middleware/notFound');

const authRoutes = require('./src/modules/auth/routes');
const userRoutes = require('./src/modules/users/routes');
const neighborhoodRoutes = require('./src/modules/neighborhoods/routes');
const postRoutes = require('./src/modules/posts/routes');
const commentRoutes = require('./src/modules/comments/routes');
const marketplaceRoutes = require('./src/modules/marketplace/routes');
const serviceRoutes = require('./src/modules/services/routes');
const notificationRoutes = require('./src/modules/notifications/routes');
const chatRoutes = require('./src/modules/chat/routes');
const searchRoutes = require('./src/modules/search/routes');
const reportRoutes = require('./src/modules/reports/routes');
const adminRoutes = require('./src/modules/admin/routes');

const app = express();

app.set('trust proxy', 1);

app.use(helmet());

app.use(cors({
  origin: process.env.CORS_ORIGINS === '*'
    ? '*'
    : process.env.CORS_ORIGINS?.split(','),
  credentials: true,
}));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.', errors: [] },
}));

app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === '/health' } }));

app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'OK', data: { uptime: process.uptime() } });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/neighborhoods', neighborhoodRoutes);
app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/posts/:postId/comments', commentRoutes); // nested: POST /posts/:id/comments
app.use('/api/v1/comments', commentRoutes);               // standalone: DELETE /comments/:id
app.use('/api/v1/marketplace', marketplaceRoutes);
app.use('/api/v1/services', serviceRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
