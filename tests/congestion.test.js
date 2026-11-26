/**
 * MobiliiQ — Automated Tests: Congestion Intelligence Engine
 * Tests severity thresholds, clamping, priority formula, trend detection, and ranking.
 * Run with: node --test
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getSeverity,
  clampScore,
  calculatePriority,
  calculateTrend,
  sortHotspotsByPriority,
  advanceCongestionEngine,
  getRankedHotspots
} = require('../src/congestion');

test('1. Severity thresholds at boundary values', () => {
  // Low: 0–34
  assert.equal(getSeverity(0), 'Low');
  assert.equal(getSeverity(15), 'Low');
  assert.equal(getSeverity(34), 'Low');

  // Moderate: 35–59
  assert.equal(getSeverity(35), 'Moderate');
  assert.equal(getSeverity(45), 'Moderate');
  assert.equal(getSeverity(59), 'Moderate');

  // High: 60–79
  assert.equal(getSeverity(60), 'High');
  assert.equal(getSeverity(70), 'High');
  assert.equal(getSeverity(79), 'High');

  // Critical: 80–100
  assert.equal(getSeverity(80), 'Critical');
  assert.equal(getSeverity(95), 'Critical');
  assert.equal(getSeverity(100), 'Critical');
});

test('2. Score clamping strictly between 0 and 100', () => {
  assert.equal(clampScore(-15), 0);
  assert.equal(clampScore(0), 0);
  assert.equal(clampScore(42), 42);
  assert.equal(clampScore(100), 100);
  assert.equal(clampScore(125), 100);
  assert.equal(clampScore(NaN), 0);
});

test('3. Priority formula correctness: round(congestionScore * 0.65 + recurrenceIndex * 0.35)', () => {
  // 80 * 0.65 = 52; 60 * 0.35 = 21; 52 + 21 = 73
  assert.equal(calculatePriority(80, 60), 73);

  // 100 * 0.65 = 65; 100 * 0.35 = 35; 65 + 35 = 100
  assert.equal(calculatePriority(100, 100), 100);

  // 0 * 0.65 = 0; 0 * 0.35 = 0; total = 0
  assert.equal(calculatePriority(0, 0), 0);

  // 88 * 0.65 = 57.2; 94 * 0.35 = 32.9; 57.2 + 32.9 = 90.1 => 90
  assert.equal(calculatePriority(88, 94), 90);

  // Boundary clamping check
  assert.equal(calculatePriority(150, 200), 100);
  assert.equal(calculatePriority(-20, -50), 0);
});

test('4. Trend detection thresholds', () => {
  // Worsening: currentScore > previousScore + 2
  assert.equal(calculateTrend(85, 82), 'Worsening'); // delta +3
  assert.equal(calculateTrend(70, 67), 'Worsening'); // delta +3

  // Improving: currentScore < previousScore - 2
  assert.equal(calculateTrend(60, 63), 'Improving'); // delta -3
  assert.equal(calculateTrend(40, 45), 'Improving'); // delta -5

  // Stable: delta within [-2, +2]
  assert.equal(calculateTrend(80, 80), 'Stable');
  assert.equal(calculateTrend(81, 80), 'Stable'); // delta +1
  assert.equal(calculateTrend(82, 80), 'Stable'); // delta +2
  assert.equal(calculateTrend(78, 80), 'Stable'); // delta -2
});

test('5. Priority ranking order and tie-breaking', () => {
  const sample = [
    { id: 'A', priorityScore: 70, congestionScore: 75 },
    { id: 'B', priorityScore: 90, congestionScore: 85 },
    { id: 'C', priorityScore: 70, congestionScore: 80 }, // Same priority as A, higher congestion
    { id: 'D', priorityScore: 45, congestionScore: 50 }
  ];

  const sorted = sortHotspotsByPriority(sample);
  assert.equal(sorted[0].id, 'B'); // 90
  assert.equal(sorted[1].id, 'C'); // 70 (tie-break 80)
  assert.equal(sorted[2].id, 'A'); // 70 (tie-break 75)
  assert.equal(sorted[3].id, 'D'); // 45
});

test('6. Deterministic and bounded congestion progression', () => {
  const initial = getRankedHotspots()[0].congestionScore;
  advanceCongestionEngine(100);
  const updated = getRankedHotspots()[0].congestionScore;

  assert.ok(updated >= 0 && updated <= 100, 'Score must remain clamped');
  assert.ok(Math.abs(updated - initial) <= 3, 'Change per tick must be smooth, not erratic');
});
