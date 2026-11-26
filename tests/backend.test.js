/**
 * MobiliiQ — Production Backend Architecture Automated Tests
 * Tests congestion engine heuristics, provider abstraction & normalization,
 * authentication, RBAC, dispatch concurrency, and simulation guardrails.
 * 
 * Run with: node --test
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  calculateCongestionScore,
  classifySeverity,
  calculateRecurrenceIndex,
  calculatePriorityScore,
  detectTrend,
  calculateCongestionSnapshot,
} = require('../src/services/congestionEngine');

const { TomTomTrafficProvider } = require('../src/services/providers/tomtomTrafficProvider');
const { hashPassword, comparePassword, generateToken, verifyToken } = require('../src/services/authService');
const { calculateHaversineDistanceKm, DispatchService } = require('../src/services/dispatchService');

// =============================================================================
// 1. CONGESTION ENGINE TESTS
// =============================================================================
test('1.1. Congestion score speed ratio calculation and boundary clamping', () => {
  // Speed ratio: clamp(100 * (1 - observed / reference), 0, 100)
  assert.equal(calculateCongestionScore(20, 60), 67); // 1 - 20/60 = 0.6667 -> 67
  assert.equal(calculateCongestionScore(0, 50), 100); // Standstill = 100%
  assert.equal(calculateCongestionScore(50, 50), 0);   // Free flow = 0%
  assert.equal(calculateCongestionScore(60, 50), 0);   // Faster than reference clamped to 0
  
  // Negative / invalid speed inputs must return null (not fake numbers)
  assert.equal(calculateCongestionScore(-5, 50), null);
  assert.equal(calculateCongestionScore(30, 0), null);
  assert.equal(calculateCongestionScore(null, 50), null);
});

test('1.2. Severity classification matches defined thresholds', () => {
  assert.equal(classifySeverity(0), 'LOW');
  assert.equal(classifySeverity(34), 'LOW');
  assert.equal(classifySeverity(35), 'MODERATE');
  assert.equal(classifySeverity(59), 'MODERATE');
  assert.equal(classifySeverity(60), 'HIGH');
  assert.equal(classifySeverity(79), 'HIGH');
  assert.equal(classifySeverity(80), 'CRITICAL');
  assert.equal(calculateCongestionScore(10, 50), 80);
  assert.equal(classifySeverity(100), 'CRITICAL');
});

test('1.3. Recurrence index correctly distinguishes insufficient vs sufficient history', () => {
  // Single observation or < 4 must be marked provisional
  const singleObs = [{ congestionScore: 85, timestamp: new Date() }];
  const singleResult = calculateRecurrenceIndex(singleObs);
  assert.equal(singleResult.isProvisional, true);
  assert.ok(singleResult.reason.includes('Insufficient'));

  // Sufficient history (>= 4 observations)
  const history = [
    { congestionScore: 70, timestamp: new Date() },
    { congestionScore: 60, timestamp: new Date() },
    { congestionScore: 40, timestamp: new Date() },
    { congestionScore: 80, timestamp: new Date() },
  ];
  const suffResult = calculateRecurrenceIndex(history);
  assert.equal(suffResult.isProvisional, false);
  // 3 out of 4 are >= 50%
  assert.equal(suffResult.recurrenceIndex, 75);
});

test('1.4. Priority score transparently handles provisional recurrence', () => {
  // Provisional recurrence must NOT fabricate historical weighting
  const provPriority = calculatePriorityScore(80, 0, true);
  assert.equal(provPriority.priorityScore, 80);
  assert.equal(provPriority.recurrenceIncluded, false);

  // Normal recurrence: round(congestionScore * 0.65 + recurrenceIndex * 0.35)
  // 80 * 0.65 + 60 * 0.35 = 52 + 21 = 73
  const normalPriority = calculatePriorityScore(80, 60, false);
  assert.equal(normalPriority.priorityScore, 73);
  assert.equal(normalPriority.recurrenceIncluded, true);
});

test('1.5. Trend detection handles delta thresholds and missing previous observations', () => {
  assert.equal(detectTrend(75, null), 'STABLE');
  assert.equal(detectTrend(75, 68), 'RISING');   // +7 >= +5
  assert.equal(detectTrend(60, 68), 'FALLING');  // -8 <= -5
  assert.equal(detectTrend(62, 60), 'STABLE');   // +2 < +5
});

// =============================================================================
// 2. TRAFFIC PROVIDER ABSTRACTION & TOMTOM ADAPTER TESTS
// =============================================================================
test('2.1. TomTom provider reports provider_not_configured when key is missing', async () => {
  const provider = new TomTomTrafficProvider({ apiKey: '' });
  const status = await provider.checkConfiguration();
  assert.equal(status.configured, false);
  assert.equal(status.status, 'provider_not_configured');
});

test('2.2. TomTom provider normalizes flowSegmentData fixture into documented internal schema', () => {
  const provider = new TomTomTrafficProvider({ apiKey: 'mock_test_key' });
  const fixture = {
    frc: 'FRC0',
    currentSpeed: 18,
    freeFlowSpeed: 55,
    currentTravelTime: 180,
    freeFlowTravelTime: 60,
    confidence: 0.95,
    roadClosure: false,
  };

  const normalized = provider.normalizeObservation('JNC-001', fixture);
  assert.equal(normalized.junctionId, 'JNC-001');
  assert.equal(normalized.observedSpeed, 18);
  assert.equal(normalized.referenceSpeed, 55);
  assert.equal(normalized.trafficVolume, null); // TomTom doesn't report volume
  assert.equal(normalized.calculatedCongestionScore, 67);
  assert.equal(normalized.sourceProvider, 'TOMTOM');
  assert.equal(normalized.dataQuality, 'REAL_TIME');
});

test('2.3. TomTom provider rejects invalid coordinates and implausible road speeds', () => {
  const provider = new TomTomTrafficProvider({ apiKey: 'mock_test_key' });
  assert.equal(provider.isValidCoordinate(95, 77), false); // lat > 90
  assert.equal(provider.isValidCoordinate(12.9, 200), false); // lng > 180
  assert.equal(provider.isValidCoordinate(12.9, 77.6), true);

  // Implausible speeds (> 250 km/h) rejected
  const crazySpeedFixture = { currentSpeed: 380, freeFlowSpeed: 60 };
  assert.equal(provider.normalizeObservation('JNC-001', crazySpeedFixture), null);
});

// =============================================================================
// 3. AUTHENTICATION & RBAC TESTS
// =============================================================================
test('3.1. Password hashing and verification with bcrypt', async () => {
  const password = 'testOperatorSecretPass!';
  const hash = await hashPassword(password);
  assert.notEqual(hash, password);
  assert.ok(hash.startsWith('$2'));

  const matches = await comparePassword(password, hash);
  assert.equal(matches, true);

  const wrong = await comparePassword('wrongPass', hash);
  assert.equal(wrong, false);
});

test('3.2. JWT issuance and verification with role preservation', () => {
  const user = { id: 'U-101', email: 'op@mobiliiq.gov', name: 'Officer Rao', role: 'OPERATOR' };
  const token = generateToken(user);
  assert.ok(typeof token === 'string');

  const decoded = verifyToken(token);
  assert.equal(decoded.id, user.id);
  assert.equal(decoded.email, user.email);
  assert.equal(decoded.role, 'OPERATOR');

  const invalid = verifyToken('invalid.token.payload');
  assert.equal(invalid, null);
});

// =============================================================================
// 4. PERSISTENT DISPATCH & CONCURRENCY CONFLICT TESTS
// =============================================================================
test('4.1. Haversine proximity calculation', () => {
  // Silk Board (12.9175, 77.6250) to MG Road (12.9740, 77.6030) ~ 6.7 - 7.0 km
  const dist = calculateHaversineDistanceKm(12.9175, 77.6250, 12.9740, 77.6030);
  assert.ok(dist >= 6.5 && dist <= 7.5);
});

test('4.2. Atomic dispatch reservation and concurrency conflict protection', async () => {
  const service = new DispatchService();

  // Create dispatch for junction JNC-001
  const dispatch1 = await service.createDispatch({
    junctionId: 'JNC-001',
    unitId: 'UNIT-01',
    operator: { id: 'OP-1', name: 'Test Operator', role: 'OPERATOR' },
    notes: 'Test dispatch 1',
    allowSimulated: true,
  });

  assert.equal(dispatch1.fieldUnitId, 'UNIT-01');
  assert.equal(dispatch1.dispatchStatus, 'ASSIGNED');
  assert.equal(dispatch1.isSimulated, true);

  // Attempting concurrent dispatch of the same unit must throw Conflict error
  await assert.rejects(
    async () => {
      await service.createDispatch({
        junctionId: 'JNC-002',
        unitId: 'UNIT-01',
        operator: { id: 'OP-2', name: 'Second Operator', role: 'OPERATOR' },
        allowSimulated: true,
      });
    },
    (err) => {
      assert.equal(err.code, 'UNIT_UNAVAILABLE');
      return true;
    }
  );

  // Transition status to RESOLVED
  const resolved = await service.updateDispatchStatus(dispatch1.id, 'RESOLVED');
  assert.equal(resolved.dispatchStatus, 'RESOLVED');
  assert.ok(resolved.completionTimestamp);

  // Unit should now be AVAILABLE again
  const unit = await service.getUnitById('UNIT-01');
  assert.equal(unit.status, 'AVAILABLE');
});
