const { Sequelize } = require('sequelize');
const env = require('./environment');

const sequelize = new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
  host: env.DB_HOST,
  port: env.DB_PORT,
  dialect: 'postgres',
  logging: env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 10,
    min: 2,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    timestamps: true,
    underscored: true,
  },
});

/**
 * Create the database if it doesn't exist.
 * Connects to the default 'postgres' database to run CREATE DATABASE.
 */
async function ensureDatabaseExists() {
  const { Client } = require('pg');
  const client = new Client({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: 'postgres',
  });

  try {
    await client.connect();
    const res = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [env.DB_NAME]
    );
    if (res.rowCount === 0) {
      await client.query(`CREATE DATABASE "${env.DB_NAME}"`);
      console.log(`✅ Database "${env.DB_NAME}" created successfully`);
    } else {
      console.log(`✅ Database "${env.DB_NAME}" already exists`);
    }
  } catch (error) {
    console.error('❌ Error ensuring database exists:', error.message);
    throw error;
  } finally {
    await client.end();
  }
}

module.exports = { sequelize, ensureDatabaseExists };
