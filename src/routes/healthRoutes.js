const { Router } = require('express');
const { getDatabaseStatus, testDatabaseConnection } = require('../db/prismaClient');
const { default: trafficIngestionService } = require('../services/trafficIngestionService');
const { wsManager } = require('../websocket/connectionManager');
const config = require('../config');

const router = Router();

const { getSummaryStats } = require('../state');

router.get('/health', async (req, res) => {
  const dbStatus = await testDatabaseConnection();
  const providerStatus = trafficIngestionService.getStatus();
  const summary = getSummaryStats();

  res.status(200).json({
    status: 'healthy',
    application: 'MobiliiQ — Traffic Congestion Intelligence Dashboard',
    tagline: 'See congestion. Predict priority. Act smarter.',
    version: '2.0.0',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    websocketAvailable: true,
    simulated: true,
    metricsSummary: summary,
    database: {
      status: dbStatus.connected ? 'connected' : (dbStatus.urlConfigured ? 'disconnected' : 'unconfigured'),
      connected: dbStatus.connected,
      error: dbStatus.error,
    },
    trafficProvider: {
      provider: providerStatus.provider.providerName,
      status: providerStatus.provider.status,
      configured: providerStatus.provider.configured,
      lastSuccess: providerStatus.provider.lastSuccess,
    },
    websocket: {
      connectedClients: wsManager.getClientCount(),
      status: 'active',
    },
    environment: {
      nodeEnv: config.NODE_ENV,
      demoMode: config.DEMO_MODE,
    },
  });
});

router.get('/status', (req, res) => {
  const dbStatus = getDatabaseStatus();
  const providerStatus = trafficIngestionService.getStatus();

  res.json({
    application: 'MobiliiQ Traffic Congestion Intelligence',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    database: {
      connected: dbStatus.connected,
      configured: dbStatus.configured,
      lastError: dbStatus.lastError,
    },
    provider: {
      name: providerStatus.provider.providerName,
      status: providerStatus.provider.status,
      configured: providerStatus.provider.configured,
      lastSuccess: providerStatus.provider.lastSuccess,
      lastError: providerStatus.provider.lastError,
      metrics: providerStatus.provider.metrics,
    },
    ingestion: providerStatus.ingestion,
    demoModeActive: config.DEMO_MODE,
    realCadIntegrationActive: Boolean(config.REAL_CAD_INTEGRATION_URL),
  });
});

router.get('/traffic/provider-status', (req, res) => {
  const providerStatus = trafficIngestionService.getStatus();
  res.json({
    provider: providerStatus.provider,
    ingestion: providerStatus.ingestion,
    instructions: !providerStatus.provider.configured
      ? 'To enable live TomTom Traffic Flow ingestion, set TOMTOM_API_KEY in your environment (.env file).'
      : 'TomTom Traffic Flow provider is configured and actively polled.',
  });
});

module.exports = router;
