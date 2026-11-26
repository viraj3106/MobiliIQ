/**
 * MobiliiQ — Automated Tests: REST APIs & Dispatch Workflow
 * Tests /api/health, /api/state, and /api/dispatch validation and assignment.
 * Run with: node --test
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');

// Load master server module
const { server, app, cleanShutdown } = require('../server');

const TEST_PORT = 3991;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

test.before((t, done) => {
  server.listen(TEST_PORT, done);
});

test.after((t, done) => {
  cleanShutdown(done);
});

test('1. GET /api/health returns valid service health JSON', async () => {
  const res = await fetch(`${BASE_URL}/api/health`);
  assert.equal(res.status, 200);

  const data = await res.json();
  assert.equal(data.status, 'healthy');
  assert.ok(data.application.includes('MobiliiQ'));
  assert.equal(data.simulated, true);
  assert.equal(data.websocketAvailable, true);
  assert.ok(typeof data.timestamp === 'string');
  assert.ok(typeof data.metricsSummary === 'object');
  assert.ok(data.metricsSummary.totalHotspots >= 5);
});

test('2. GET /api/state returns complete authoritative state snapshot', async () => {
  const res = await fetch(`${BASE_URL}/api/state`);
  assert.equal(res.status, 200);

  const data = await res.json();
  assert.equal(data.simulated, true);
  assert.ok(Array.isArray(data.hotspots));
  assert.ok(data.hotspots.length >= 6);
  assert.ok(Array.isArray(data.corridors));
  assert.ok(data.corridors.length >= 4);
  assert.ok(Array.isArray(data.units));
  assert.ok(data.units.length >= 6);

  // Check hotspot structure
  const h = data.hotspots[0];
  assert.ok(h.id);
  assert.ok(h.name);
  assert.ok(h.corridor);
  assert.ok(typeof h.congestionScore === 'number');
  assert.ok(typeof h.recurrenceIndex === 'number');
  assert.ok(typeof h.priorityScore === 'number');
  assert.ok(['Low', 'Moderate', 'High', 'Critical'].includes(h.severity));
  assert.ok(['Worsening', 'Stable', 'Improving'].includes(h.trend));

  // Check summary statistics
  assert.ok(data.summary);
  assert.ok(typeof data.summary.totalHotspots === 'number');
  assert.ok(typeof data.summary.criticalHotspots === 'number');
  assert.ok(typeof data.summary.availableUnits === 'number');
});

test('3. POST /api/dispatch rejects malformed or missing body', async () => {
  // Empty body
  const resEmpty = await fetch(`${BASE_URL}/api/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  assert.equal(resEmpty.status, 400);
  const dataEmpty = await resEmpty.json();
  assert.equal(dataEmpty.error, 'Bad Request');

  // Empty string hotspotId
  const resBlank = await fetch(`${BASE_URL}/api/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hotspotId: "   " })
  });
  assert.equal(resBlank.status, 400);
});

test('4. POST /api/dispatch returns 404 for unknown hotspot', async () => {
  const res = await fetch(`${BASE_URL}/api/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hotspotId: 'UNKNOWN-HOTSPOT-999' })
  });
  assert.equal(res.status, 404);
  const data = await res.json();
  assert.equal(data.error, 'Not Found');
  assert.ok(data.message.includes('UNKNOWN-HOTSPOT-999'));
});

test('5. POST /api/dispatch successfully assigns nearest available unit', async () => {
  // Reset any previous dispatches first
  await fetch(`${BASE_URL}/api/reset-dispatch`, { method: 'POST' });

  const res = await fetch(`${BASE_URL}/api/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hotspotId: 'HOTSPOT-01' })
  });

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(data.assignedUnit);
  assert.equal(data.assignedUnit.status, 'ASSIGNED');
  assert.ok(data.dispatch);
  assert.equal(data.dispatch.hotspotId, 'HOTSPOT-01');
  assert.ok(data.dispatch.distanceKm > 0);
  assert.ok(data.dispatch.etaMinutes >= 1);
});

test('6. POST /api/dispatch handles exhaustion when all units are assigned', async () => {
  // Continuously dispatch until all 8 units are occupied
  for (let i = 0; i < 8; i++) {
    await fetch(`${BASE_URL}/api/dispatch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hotspotId: 'HOTSPOT-01' })
    });
  }

  // 9th dispatch should fail with 409 Conflict
  const resExhausted = await fetch(`${BASE_URL}/api/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hotspotId: 'HOTSPOT-02' })
  });

  assert.equal(resExhausted.status, 409);
  const dataExhausted = await resExhausted.json();
  assert.equal(dataExhausted.error, 'Conflict');
  assert.ok(dataExhausted.message.includes('No field units currently available'));

  // Reset for subsequent tests
  const resetRes = await fetch(`${BASE_URL}/api/reset-dispatch`, { method: 'POST' });
  assert.equal(resetRes.status, 200);
});

test('7. GET /api/temporal returns valid hourly simulation data', async () => {
  const res = await fetch(`${BASE_URL}/api/temporal?hour=9&dayMode=Weekday`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.simulated, true);
  assert.equal(data.hour, 9);
  assert.equal(data.isPeakHour, true);
  assert.ok(Array.isArray(data.hotspots));
  assert.equal(data.hotspots.length, 20);
  assert.ok(data.cityAverageCongestion > 0);
});

test('8. GET /api/matrix/weekly returns 7-day x 24-hour recurrence data', async () => {
  const res = await fetch(`${BASE_URL}/api/matrix/weekly`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.simulated, true);
  assert.ok(Array.isArray(data.days));
  assert.equal(data.days.length, 7);
  assert.equal(data.days[0].hours.length, 24);
});

test('9. GET /api/predictions returns 30-minute ML congestion forecasts', async () => {
  const res = await fetch(`${BASE_URL}/api/predictions`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.simulated, true);
  assert.equal(data.horizon, '30_MINUTES');
  assert.ok(Array.isArray(data.predictions));
  assert.equal(data.predictions.length, 20);
  assert.ok(typeof data.predictions[0].forecastScore30m === 'number');
});

test('10. GET /api/briefing returns police shift briefing structure', async () => {
  const res = await fetch(`${BASE_URL}/api/briefing`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.simulated, true);
  assert.ok(data.briefingId);
  assert.ok(data.dutyOfficer);
  assert.ok(Array.isArray(data.topCriticalHotspots));
  assert.ok(Array.isArray(data.tacticalDirectives));
});

test('11. GET /api/export/csv returns valid CSV format with headers', async () => {
  const res = await fetch(`${BASE_URL}/api/export/csv`);
  assert.equal(res.status, 200);
  assert.ok(res.headers.get('content-type').includes('text/csv'));
  const csv = await res.text();
  assert.ok(csv.startsWith('Rank,Hotspot ID,Junction ID'));
  const lines = csv.trim().split('\n');
  assert.equal(lines.length, 21); // 1 header + 20 hotspot rows
});

