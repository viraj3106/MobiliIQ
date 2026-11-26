/**
 * MOBILIIQ — TRAFFIC CONGESTION INTELLIGENCE DASHBOARD
 * Master Server: Express REST API + Native WebSocket (ws) Telemetry Engine
 * 
 * "See congestion. Predict priority. Act smarter."
 * 
 * NOTE: All vehicles, officers, GPS coordinates, congestion metrics, and
 * dispatches in this application are simulated for demonstration purposes.
 */

const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { WebSocketServer, WebSocket } = require('ws');

const {
  validateDispatchRequest,
  isAllowedOrigin
} = require('./src/validation');

const {
  advanceCongestionEngine,
  findHotspotById,
  getTemporalState,
  getWeeklyHeatmapMatrix,
  getMLPredictions,
  getShiftBriefingData,
  generateCsvData
} = require('./src/congestion');

const {
  fieldUnits,
  advanceUnitKinematics,
  getCorridors,
  getTickCount
} = require('./src/simulation');

const {
  dispatchUnitToHotspot,
  releaseUnit,
  getDispatchLogs,
  resetDispatchLogs
} = require('./src/dispatch');

const {
  getSummaryStats,
  getFullStateSnapshot,
  getTelemetryTickSnapshot
} = require('./src/state');

// Modular Production Backend Architecture
const healthRoutes = require('./src/routes/healthRoutes');
const authRoutes = require('./src/routes/authRoutes');
const junctionRoutes = require('./src/routes/junctionRoutes');
const congestionRoutes = require('./src/routes/congestionRoutes');
const analyticsRoutes = require('./src/routes/analyticsRoutes');
const unitRoutes = require('./src/routes/unitRoutes');
const dispatchRoutes = require('./src/routes/dispatchRoutes');
const trafficRoutes = require('./src/routes/trafficRoutes');

const { default: trafficIngestionService } = require('./src/services/trafficIngestionService');
const { default: dispatchService } = require('./src/services/dispatchService');
const { startTrafficIngestionJob, stopTrafficIngestionJob } = require('./src/jobs/trafficIngestionJob');
const { wsManager } = require('./src/websocket/connectionManager');
const { disconnectPrisma } = require('./src/db/prismaClient');

const app = express();
const server = http.createServer(app);

const PORT = parseInt(process.env.PORT, 10) || 3001;
const SIMULATION_INTERVAL_MS = parseInt(process.env.SIMULATION_INTERVAL_MS, 10) || 1000;

// =============================================================================
// 1. MIDDLEWARE PIPELINE
// =============================================================================
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Safe JSON Body Parsing Error Handler
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: "Bad Request",
      message: "Malformed JSON payload in request body",
      simulated: true
    });
  }
  next(err);
});

// Serve static frontend files from 'public' directory with no-cache headers for live dev
const publicDir = path.join(__dirname, 'public');
app.use((req, res, next) => {
  if (req.method === 'GET' && (req.path.endsWith('.html') || req.path.endsWith('.css') || req.path.endsWith('.js') || req.path === '/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  next();
});
app.use(express.static(publicDir, { etag: false, maxAge: 0 }));

// =============================================================================
// 2. WEBSOCKET SERVER SETUP (Native 'ws')
// =============================================================================
const wss = new WebSocketServer({
  noServer: true,
  clientTracking: true
});

// Safe HTTP Upgrade Handler with Origin Validation
server.on('upgrade', (request, socket, head) => {
  const origin = request.headers.origin;
  if (!isAllowedOrigin(origin)) {
    socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
    socket.destroy();
    return;
  }

  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request);
  });
});

/**
 * Broadcasts JSON message safely to all connected, ready WebSocket clients
 */
function broadcast(type, payload) {
  const message = JSON.stringify({
    type,
    timestamp: Date.now(),
    payload
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(message);
      } catch (err) {
        console.error('WebSocket send error:', err.message);
      }
    }
  });
}

// Attach modular services to broadcaster
trafficIngestionService.setBroadcaster((type, payload) => broadcast(type, payload));
dispatchService.setBroadcaster((type, payload) => broadcast(type, payload));
wsManager.init(wss);

// WebSocket Connection Lifecycle
wss.on('connection', (ws, req) => {
  ws.isAlive = true;

  ws.on('pong', () => {
    ws.isAlive = true;
  });

  // 1. Send INIT_STATE immediately upon client connection
  try {
    const initialState = getFullStateSnapshot();
    ws.send(JSON.stringify({
      type: "INIT_STATE",
      timestamp: Date.now(),
      payload: initialState
    }));
  } catch (err) {
    console.error('Error sending INIT_STATE to client:', err.message);
  }

  // Handle incoming messages from clients safely
  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'PING') {
        ws.send(JSON.stringify({ type: 'PONG', timestamp: Date.now() }));
      } else if (msg.type === 'DISPATCH_UNIT') {
        const hotspotId = msg.payload?.hotspotId;
        const hotspot = findHotspotById(hotspotId);
        const result = dispatchUnitToHotspot(hotspot, fieldUnits);
        if (result.success) {
          broadcast("DISPATCH_UNIT", {
            dispatch: result.dispatch,
            unit: result.unit,
            summary: getSummaryStats()
          });
        }
      }
    } catch (parseErr) {
      // Malformed client messages must never crash server
      try {
        ws.send(JSON.stringify({
          type: "ERROR",
          error: "Invalid message format",
          simulated: true
        }));
      } catch (e) {}
    }
  });

  ws.on('error', (err) => {
    console.error('WebSocket client socket error:', err.message);
  });
});

// Periodic Heartbeat / Ping to detect and clean up dead sockets
const heartbeatInterval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) {
      return ws.terminate();
    }
    ws.isAlive = false;
    ws.ping();
  });
}, 30000);

wss.on('close', () => {
  clearInterval(heartbeatInterval);
});

// =============================================================================
// 3. SIMULATION KINEMATICS & TRAFFIC INGESTION ENGINE
// =============================================================================
let simulationTimer = null;

function simulationTick() {
  advanceUnitKinematics();
  advanceCongestionEngine(getTickCount());
  broadcast("TELEMETRY_TICK", getTelemetryTickSnapshot());
}

function startSimulation() {
  if (simulationTimer !== null) {
    clearInterval(simulationTimer);
    simulationTimer = null;
  }
  simulationTimer = setInterval(simulationTick, SIMULATION_INTERVAL_MS);
}

startSimulation();
startTrafficIngestionJob();

// =============================================================================
// 4. REST API ROUTES (Modular + Legacy Compatibility)
// =============================================================================

// Mount Production Modular Backend Routes
app.use('/api', healthRoutes);
app.use('/api', authRoutes);
app.use('/api', junctionRoutes);
app.use('/api', congestionRoutes);
app.use('/api', analyticsRoutes);
app.use('/api', unitRoutes);
app.use('/api', dispatchRoutes);
app.use('/api', trafficRoutes);


/**
 * GET /api/state
 * Returns authoritative snapshot including hotspots, corridors, field units, rankings, and logs.
 */
app.get('/api/state', (req, res) => {
  const state = getFullStateSnapshot();
  res.status(200).json(state);
});

/**
 * GET /api/temporal
 * Returns city congestion state for a given hour (0-23) and dayMode (Weekday|Weekend)
 */
app.get('/api/temporal', (req, res) => {
  const hour = parseInt(req.query.hour, 10) || 0;
  const dayMode = req.query.dayMode || 'Weekday';
  const temporalData = getTemporalState(hour, dayMode);
  res.status(200).json({
    simulated: true,
    ...temporalData
  });
});

/**
 * GET /api/matrix/weekly
 * Returns 7-day x 24-hour congestion matrix for heatmap visualization
 */
app.get('/api/matrix/weekly', (req, res) => {
  const matrix = getWeeklyHeatmapMatrix();
  res.status(200).json({
    simulated: true,
    ...matrix
  });
});

/**
 * GET /api/predictions
 * Returns 30-minute predictive ML congestion forecast
 */
app.get('/api/predictions', (req, res) => {
  const predictions = getMLPredictions();
  res.status(200).json({
    simulated: true,
    timestamp: new Date().toISOString(),
    horizon: "30_MINUTES",
    predictions
  });
});

/**
 * GET /api/briefing
 * Returns structured police shift briefing report data
 */
app.get('/api/briefing', (req, res) => {
  const briefing = getShiftBriefingData();
  res.status(200).json({
    simulated: true,
    ...briefing
  });
});

/**
 * GET /api/export/csv
 * Returns downloadable CSV of current hotspot rankings and telemetry
 */
app.get('/api/export/csv', (req, res) => {
  const csv = generateCsvData();
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="mobiliiq_traffic_hotspots.csv"');
  res.status(200).send(csv);
});

/**
 * POST /api/dispatch
 * Validates request, finds nearest available unit, assigns it, creates log, and broadcasts update.
 */
app.post('/api/dispatch', (req, res) => {
  const validation = validateDispatchRequest(req.body);
  if (!validation.valid) {
    return res.status(400).json({
      error: "Bad Request",
      message: validation.error,
      simulated: true
    });
  }

  const hotspot = findHotspotById(validation.hotspotId);
  if (!hotspot) {
    return res.status(404).json({
      error: "Not Found",
      message: `Hotspot with ID '${validation.hotspotId}' was not found in Bengaluru monitored network`,
      simulated: true
    });
  }

  const result = dispatchUnitToHotspot(hotspot, fieldUnits);

  if (!result.success) {
    return res.status(result.statusCode).json({
      error: result.error,
      message: result.message,
      simulated: true
    });
  }

  // Broadcast state update to all connected WebSocket clients
  broadcast("DISPATCH_UNIT", {
    dispatch: result.dispatch,
    unit: result.unit,
    summary: getSummaryStats()
  });

  return res.status(200).json({
    success: true,
    message: `Unit ${result.unit.callsign} assigned to ${hotspot.name}`,
    dispatch: result.dispatch,
    assignedUnit: result.unit,
    simulated: true
  });
});

/**
 * POST /api/reset-dispatch
 * Utility route for testing or resetting demo dispatches
 */
app.post('/api/reset-dispatch', (req, res) => {
  fieldUnits.forEach(u => {
    u.status = "AVAILABLE";
    u.currentAssignment = null;
  });
  resetDispatchLogs();

  broadcast("TELEMETRY_TICK", getTelemetryTickSnapshot());

  res.status(200).json({
    success: true,
    message: "All field units released and dispatch logs reset",
    simulated: true
  });
});

/**
 * =============================================================================
 * EMERGENCY GREEN-WAVE CORRIDOR CLEARING ENGINE (TRAF-601 / EPIC-6)
 * =============================================================================
 */
let activeGreenWave = null;

app.get('/api/greenwave', (req, res) => {
  res.status(200).json({
    active: !!activeGreenWave,
    greenWave: activeGreenWave,
    simulated: true
  });
});

app.post('/api/greenwave', (req, res) => {
  const { action, corridorId, destination } = req.body || {};

  if (action === 'DEACTIVATE' || (activeGreenWave && action !== 'ACTIVATE')) {
    activeGreenWave = null;
    broadcast("GREENWAVE_UPDATE", { active: false, greenWave: null });
    return res.status(200).json({
      success: true,
      active: false,
      message: "Emergency Green-Wave Priority Corridor Deactivated. Signals returned to standard municipal cycles.",
      simulated: true
    });
  }

  // Find priority emergency ambulance
  const ambulanceUnit = fieldUnits.find(u => u.type === 'ambulance') || fieldUnits[0];
  const targetCorridorId = corridorId || "CORR-01"; // MG Road Arterial Corridor

  activeGreenWave = {
    active: true,
    corridorId: targetCorridorId,
    corridorName: "MG Road Arterial Corridor",
    destination: destination || "Victoria Hospital / Bowring Medical Center",
    unitId: ambulanceUnit.id,
    unitCallsign: ambulanceUnit.callsign,
    preemptedSignalsCount: 6,
    etaMinutes: 3.5,
    travelTimeReductionPct: 48,
    activatedAt: new Date().toISOString()
  };

  broadcast("GREENWAVE_UPDATE", {
    active: true,
    greenWave: activeGreenWave
  });

  return res.status(200).json({
    success: true,
    active: true,
    greenWave: activeGreenWave,
    message: `EMERGENCY GREEN-WAVE ACTIVE: Corridor ${activeGreenWave.corridorName} locked for ${ambulanceUnit.callsign}. 6 signals preempted.`,
    simulated: true
  });
});

/**
 * =============================================================================
 * EDGE CCTV & ANPR VEHICLE DENSITY INGESTION (TRAF-701 / EPIC-7)
 * =============================================================================
 */
const cctvStreams = [
  {
    id: "CAM-SB-01",
    junctionId: "HS-01",
    junctionName: "Silk Board Interchange",
    corridor: "Outer Ring Road (Tech Corridor)",
    status: "ONLINE",
    feedType: "RTSP-HLS Edge AI Stream",
    resolution: "1920x1080 @ 60 FPS",
    fps: 59.8,
    latencyMs: 42,
    opticalCountPerMin: 148,
    ratedCapacityPerMin: 120,
    saturationPct: 123,
    saturationStatus: "SURGE_ALERT", // >120% per acceptance criteria
    avgSpeedKmh: 11.4,
    anprMatchRate: 99.4,
    anprPlatesPerHour: 2840,
    activePlates: ["KA 01 MJ 4921", "KA 05 EX 3319", "KA 51 MD 9011", "KA 03 HA 8812"],
    ptz: { pan: 12, tilt: -8, zoom: 1.5, mode: "NORMAL" }
  },
  {
    id: "CAM-MG-04",
    junctionId: "HS-02",
    junctionName: "MG Road Metro Junction",
    corridor: "MG Road Arterial Corridor",
    status: "ONLINE",
    feedType: "RTSP-HLS Edge AI Stream",
    resolution: "1920x1080 @ 60 FPS",
    fps: 60.0,
    latencyMs: 38,
    opticalCountPerMin: 96,
    ratedCapacityPerMin: 110,
    saturationPct: 87,
    saturationStatus: "NORMAL",
    avgSpeedKmh: 24.8,
    anprMatchRate: 99.1,
    anprPlatesPerHour: 1940,
    activePlates: ["KA 04 MC 1120", "KA 01 AB 7744", "DL 1C AA 3010"],
    ptz: { pan: 0, tilt: -4, zoom: 1.0, mode: "NORMAL" }
  },
  {
    id: "CAM-TC-02",
    junctionId: "HS-03",
    junctionName: "Trinity Circle Junction",
    corridor: "MG Road Arterial Corridor",
    status: "ONLINE",
    feedType: "RTSP-HLS Edge AI Stream",
    resolution: "1920x1080 @ 60 FPS",
    fps: 59.9,
    latencyMs: 45,
    opticalCountPerMin: 78,
    ratedCapacityPerMin: 95,
    saturationPct: 82,
    saturationStatus: "NORMAL",
    avgSpeedKmh: 21.0,
    anprMatchRate: 98.9,
    anprPlatesPerHour: 1650,
    activePlates: ["KA 02 JK 5521", "KA 53 TR 9901"],
    ptz: { pan: -15, tilt: -10, zoom: 1.2, mode: "NORMAL" }
  },
  {
    id: "CAM-RC-03",
    junctionId: "HS-04",
    junctionName: "Richmond Circle Flyover",
    corridor: "Hosur Road Corridor",
    status: "ONLINE",
    feedType: "RTSP-HLS Edge AI Stream",
    resolution: "1920x1080 @ 60 FPS",
    fps: 60.0,
    latencyMs: 40,
    opticalCountPerMin: 112,
    ratedCapacityPerMin: 115,
    saturationPct: 97,
    saturationStatus: "ELEVATED",
    avgSpeedKmh: 16.5,
    anprMatchRate: 99.6,
    anprPlatesPerHour: 2210,
    activePlates: ["KA 01 EK 4004", "KA 05 Z 1999"],
    ptz: { pan: 5, tilt: -6, zoom: 1.0, mode: "NORMAL" }
  },
  {
    id: "CAM-HB-05",
    junctionId: "HS-05",
    junctionName: "Hebbal Flyover North",
    corridor: "Bellary Road Expressway",
    status: "ONLINE",
    feedType: "RTSP-HLS Edge AI Stream",
    resolution: "1920x1080 @ 60 FPS",
    fps: 59.7,
    latencyMs: 48,
    opticalCountPerMin: 165,
    ratedCapacityPerMin: 130,
    saturationPct: 127,
    saturationStatus: "SURGE_ALERT", // >120% per acceptance criteria
    avgSpeedKmh: 13.1,
    anprMatchRate: 99.3,
    anprPlatesPerHour: 3120,
    activePlates: ["KA 50 NB 7810", "KA 04 HJ 2021", "MH 02 CP 4488"],
    ptz: { pan: -20, tilt: -12, zoom: 2.0, mode: "NORMAL" }
  }
];

app.get('/api/cctv/streams', (req, res) => {
  res.status(200).json({
    success: true,
    totalCameras: cctvStreams.length,
    activeFeeds: cctvStreams.filter(c => c.status === 'ONLINE').length,
    streams: cctvStreams,
    simulated: true
  });
});

app.get('/api/cctv/:cameraId', (req, res) => {
  const cam = cctvStreams.find(c => c.id.toLowerCase() === req.params.cameraId.toLowerCase() || c.junctionId.toLowerCase() === req.params.cameraId.toLowerCase());
  if (!cam) {
    return res.status(404).json({ error: "Camera Not Found", message: `No CCTV camera associated with '${req.params.cameraId}'` });
  }
  res.status(200).json({ success: true, camera: cam, simulated: true });
});

app.post('/api/cctv/:cameraId/ptz', (req, res) => {
  const cam = cctvStreams.find(c => c.id.toLowerCase() === req.params.cameraId.toLowerCase() || c.junctionId.toLowerCase() === req.params.cameraId.toLowerCase());
  if (!cam) {
    return res.status(404).json({ error: "Camera Not Found" });
  }
  const { pan, tilt, zoom, mode } = req.body || {};
  if (pan !== undefined) cam.ptz.pan = Number(pan);
  if (tilt !== undefined) cam.ptz.tilt = Number(tilt);
  if (zoom !== undefined) cam.ptz.zoom = Math.max(1.0, Math.min(4.0, Number(zoom)));
  if (mode !== undefined) cam.ptz.mode = mode;

  broadcast("CCTV_PTZ_UPDATE", { cameraId: cam.id, ptz: cam.ptz });

  res.status(200).json({
    success: true,
    camera: cam,
    message: `Camera ${cam.id} PTZ position updated successfully.`,
    simulated: true
  });
});

/**
 * 404 Handler for undefined API routes
 */
app.use('/api', (req, res) => {
  res.status(404).json({
    error: "Not Found",
    message: `API route '${req.method} ${req.originalUrl}' does not exist`,
    availableEndpoints: [
      "GET  /api/health",
      "GET  /api/state",
      "POST /api/dispatch",
      "POST /api/reset-dispatch"
    ],
    simulated: true
  });
});

/**
 * Fallback route for Single Page Application
 */
app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

/**
 * Global Error Handler
 */
app.use((err, req, res, next) => {
  console.error("Unhandled Server Error:", err);
  res.status(500).json({
    error: "Internal Server Error",
    message: err.message || "An unexpected server error occurred",
    simulated: true
  });
});

// =============================================================================
// 5. SERVER INITIALIZATION & CLEAN SHUTDOWN
// =============================================================================
if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` MOBILIIQ — TRAFFIC CONGESTION INTELLIGENCE DASHBOARD   `);
    console.log(` Tagline:         See congestion. Predict priority.     `);
    console.log(` Server URL:      http://localhost:${PORT}             `);
    console.log(` WebSocket URL:   ws://localhost:${PORT}               `);
    console.log(` Health API:      http://localhost:${PORT}/api/health   `);
    console.log(` State API:       http://localhost:${PORT}/api/state    `);
    console.log(` Dispatch API:    http://localhost:${PORT}/api/dispatch `);
    console.log(` Active Units:    ${fieldUnits.length} Simulated Vehicles     `);
    console.log(` Corridors:       ${getCorridors().length} Bengaluru Polylines      `);
    console.log(` Telemetry Rate:  ${SIMULATION_INTERVAL_MS}ms tick interval            `);
    console.log(` Static Assets:   ${publicDir}                          `);
    console.log(` Status:          Operational (Simulated Telemetry)     `);
    console.log(`=======================================================`);
  });
}

function cleanShutdown(callback) {
  try {
    stopTrafficIngestionJob();
    disconnectPrisma();
    wsManager.closeAll();
  } catch (e) {
    console.error('Error during graceful service shutdown:', e);
  }
  if (simulationTimer !== null) {
    clearInterval(simulationTimer);
    simulationTimer = null;
  }
  clearInterval(heartbeatInterval);
  wss.close();
  server.close(callback || (() => {
    process.exit(0);
  }));
}

process.on('SIGTERM', () => cleanShutdown());
process.on('SIGINT', () => cleanShutdown());

module.exports = { app, server, wss, startSimulation, cleanShutdown };
