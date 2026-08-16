const createApp = require('./src/app');
const { sequelize, ensureDatabaseExists } = require('./src/config/database');
const env = require('./src/config/environment');
const logger = require('./src/utils/logger');

// Import models to register associations
require('./src/models');

async function startServer() {
  try {
    // Ensure database exists
    await ensureDatabaseExists();

    // Sync database (create tables if they don't exist)
    await sequelize.sync({ alter: env.NODE_ENV === 'development' });
    logger.info('Database synchronized');

    // Test database connection
    await sequelize.authenticate();
    logger.info('Database connection established');

    // Create and start Express app
    const app = createApp();

    app.listen(env.PORT, () => {
      console.log(`\n🚀 Server running on http://localhost:${env.PORT}`);
      console.log(`📚 API Docs at http://localhost:${env.PORT}/api/docs`);
      console.log(`🏥 Health check at http://localhost:${env.PORT}/health\n`);
    });
  } catch (error) {
    logger.error('Failed to start server', { error: error.message });
    console.error('❌ Server startup failed:', error);
    process.exit(1);
  }
}

startServer();
