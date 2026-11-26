const { PrismaClient } = require('@prisma/client');
const config = require('../config');

let prismaInstance = null;
let isConnected = false;
let lastConnectionAttempt = null;
let lastError = null;

function getPrisma() {
  if (!prismaInstance && config.DATABASE_URL) {
    try {
      prismaInstance = new PrismaClient({
        datasources: {
          db: {
            url: config.DATABASE_URL,
          },
        },
        log: config.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
      });
    } catch (err) {
      lastError = err.message;
    }
  }
  return prismaInstance;
}

/**
 * Checks active connection to PostgreSQL
 */
async function testDatabaseConnection() {
  lastConnectionAttempt = new Date();
  if (!config.DATABASE_URL) {
    isConnected = false;
    lastError = 'DATABASE_URL is not configured in environment.';
    return { connected: false, error: lastError, urlConfigured: false };
  }

  const client = getPrisma();
  if (!client) {
    isConnected = false;
    lastError = 'Failed to instantiate PrismaClient.';
    return { connected: false, error: lastError, urlConfigured: true };
  }

  try {
    await client.$queryRaw`SELECT 1 as ping`;
    isConnected = true;
    lastError = null;
    return { connected: true, error: null, urlConfigured: true };
  } catch (err) {
    isConnected = false;
    lastError = `Database ping failed: ${err.message}`;
    return { connected: false, error: lastError, urlConfigured: true };
  }
}

function getDatabaseStatus() {
  return {
    configured: Boolean(config.DATABASE_URL && config.DATABASE_URL.length > 0),
    connected: isConnected,
    lastAttempt: lastConnectionAttempt ? lastConnectionAttempt.toISOString() : null,
    lastError: lastError,
  };
}

async function disconnectPrisma() {
  if (prismaInstance) {
    await prismaInstance.$disconnect();
    isConnected = false;
  }
}

module.exports = {
  getPrisma,
  testDatabaseConnection,
  getDatabaseStatus,
  disconnectPrisma,
};
