const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');

/**
 * Express application factory.
 * Separating app creation from server startup makes testing easier.
 */
function createApp() {
  const app = express();

  // ─── Security & Core Middleware ────────────────────────
  app.use(helmet());
  app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan('dev'));

  // ─── Rate Limiting ────────────────────────────────────
  app.use('/api', apiLimiter);

  // ─── API Documentation ────────────────────────────────
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'Task Dashboard API Docs',
    customCss: '.swagger-ui .topbar { display: none }',
  }));

  // ─── API Routes ───────────────────────────────────────
  app.use('/api', routes);

  // ─── Health Check ─────────────────────────────────────
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // ─── 404 Handler ──────────────────────────────────────
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: `Route ${req.method} ${req.originalUrl} not found`,
    });
  });

  // ─── Global Error Handler ─────────────────────────────
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
