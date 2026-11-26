const { default: trafficIngestionService } = require('../services/trafficIngestionService');
const config = require('../config');

let intervalTimer = null;
let isStarted = false;

function startTrafficIngestionJob(intervalSeconds = null) {
  if (isStarted) {
    return;
  }

  const seconds = intervalSeconds || config.TRAFFIC_POLL_INTERVAL_SECONDS || 60;
  const intervalMs = Math.max(seconds, 15) * 1000;

  console.log(`[TrafficIngestionJob] Starting scheduled traffic ingestion (interval: ${seconds}s)`);

  trafficIngestionService.runCycle().catch((err) => {
    console.error('[TrafficIngestionJob] Initial cycle failed:', err.message);
  });

  intervalTimer = setInterval(() => {
    trafficIngestionService.runCycle().catch((err) => {
      console.error('[TrafficIngestionJob] Scheduled cycle failed:', err.message);
    });
  }, intervalMs);

  isStarted = true;
}

function stopTrafficIngestionJob() {
  if (intervalTimer) {
    clearInterval(intervalTimer);
    intervalTimer = null;
    isStarted = false;
    console.log('[TrafficIngestionJob] Stopped scheduled traffic ingestion.');
  }
}

module.exports = {
  startTrafficIngestionJob,
  stopTrafficIngestionJob,
};
