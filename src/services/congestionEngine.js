/**
 * MobiliiQ Congestion Calculation Engine
 * 
 * Deterministic service calculating congestion from actual available traffic observations.
 * Transparent heuristic:
 *   congestionPercent = clamp(100 * (1 - observedSpeed / referenceSpeed), 0, 100)
 * 
 * Limitations:
 * - Heuristic speed ratio assumes free-flow speed represents ideal uninhibited flow.
 * - Does not infer or manufacture volume if external provider does not supply it.
 * - Recurrence index is computed strictly from historical windows; marked provisional if observations < minimum threshold.
 */

const SEVERITY_THRESHOLDS = {
  LOW: { min: 0, max: 34, label: 'LOW' },
  MODERATE: { min: 35, max: 59, label: 'MODERATE' },
  HIGH: { min: 60, max: 79, label: 'HIGH' },
  CRITICAL: { min: 80, max: 100, label: 'CRITICAL' },
};

const MIN_OBSERVATIONS_FOR_RECURRENCE = 4;
const CONGESTION_REC_THRESHOLD = 50; // observations >= 50% are counted as congested windows

/**
 * Clamp a number between min and max
 */
function clamp(val, min = 0, max = 100) {
  if (Number.isNaN(val) || val === null || val === undefined) return min;
  return Math.min(Math.max(val, min), max);
}

/**
 * Calculates raw congestion score from observed speed and free-flow reference speed
 * @param {number} observedSpeed 
 * @param {number} referenceSpeed 
 * @returns {number|null} 0-100 or null if invalid inputs
 */
function calculateCongestionScore(observedSpeed, referenceSpeed) {
  if (typeof observedSpeed !== 'number' || typeof referenceSpeed !== 'number') {
    return null;
  }
  if (observedSpeed < 0 || referenceSpeed <= 0) {
    return null;
  }
  const ratio = 1 - (observedSpeed / referenceSpeed);
  return Math.round(clamp(100 * ratio, 0, 100));
}

/**
 * Classifies congestion score into severity category
 * @param {number} score 
 * @returns {'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL'}
 */
function classifySeverity(score) {
  const s = clamp(score, 0, 100);
  if (s >= 80) return 'CRITICAL';
  if (s >= 60) return 'HIGH';
  if (s >= 35) return 'MODERATE';
  return 'LOW';
}

/**
 * Computes recurrence index from historical observations
 * If count < MIN_OBSERVATIONS_FOR_RECURRENCE, marks recurrence as provisional / insufficient.
 * @param {Array<{ congestionScore: number, timestamp: Date|string }>} historicalObservations 
 * @returns {{ recurrenceIndex: number, isProvisional: boolean, sampleSize: number, reason: string }}
 */
function calculateRecurrenceIndex(historicalObservations = []) {
  const validObservations = historicalObservations.filter(
    (obs) => obs && typeof obs.congestionScore === 'number' && !Number.isNaN(obs.congestionScore)
  );

  const sampleSize = validObservations.length;
  if (sampleSize < MIN_OBSERVATIONS_FOR_RECURRENCE) {
    return {
      recurrenceIndex: 0,
      isProvisional: true,
      sampleSize,
      reason: `Insufficient historical observation windows (have ${sampleSize}, need at least ${MIN_OBSERVATIONS_FOR_RECURRENCE}). Recurrence index is provisional.`,
    };
  }

  const congestedCount = validObservations.filter(
    (obs) => obs.congestionScore >= CONGESTION_REC_THRESHOLD
  ).length;

  const recurrenceIndex = Math.round((congestedCount / sampleSize) * 100);

  return {
    recurrenceIndex: clamp(recurrenceIndex, 0, 100),
    isProvisional: false,
    sampleSize,
    reason: `Calculated from ${sampleSize} historical observation windows with ${congestedCount} exceeding threshold >= ${CONGESTION_REC_THRESHOLD}%.`,
  };
}

/**
 * Calculates priority score:
 * priorityScore = round(congestionScore * 0.65 + recurrenceIndex * 0.35)
 * If recurrence is provisional/unavailable, handles priority transparently.
 * @param {number} congestionScore 
 * @param {number} recurrenceIndex 
 * @param {boolean} recurrenceProvisional 
 * @returns {{ priorityScore: number, formula: string, recurrenceIncluded: boolean }}
 */
function calculatePriorityScore(congestionScore, recurrenceIndex = 0, recurrenceProvisional = false) {
  const validCongestion = clamp(congestionScore, 0, 100);

  if (recurrenceProvisional) {
    // Transparent fallback: weighting 100% on current congestion when recurrence is unproven
    return {
      priorityScore: Math.round(validCongestion),
      formula: 'priorityScore = congestionScore (recurrence provisional/insufficient)',
      recurrenceIncluded: false,
    };
  }

  const validRecurrence = clamp(recurrenceIndex, 0, 100);
  const priorityScore = Math.round((validCongestion * 0.65) + (validRecurrence * 0.35));

  return {
    priorityScore: clamp(priorityScore, 0, 100),
    formula: 'priorityScore = round(congestionScore * 0.65 + recurrenceIndex * 0.35)',
    recurrenceIncluded: true,
  };
}

/**
 * Detects trend by comparing current observation against previous observation
 * Thresholds: delta >= +5 is RISING, delta <= -5 is FALLING, otherwise STABLE
 * @param {number} currentScore 
 * @param {number|null} previousScore 
 * @param {number} threshold 
 * @returns {'RISING' | 'FALLING' | 'STABLE'}
 */
function detectTrend(currentScore, previousScore, threshold = 5) {
  if (previousScore === null || previousScore === undefined || Number.isNaN(previousScore)) {
    return 'STABLE';
  }
  const delta = currentScore - previousScore;
  if (delta >= threshold) return 'RISING';
  if (delta <= -threshold) return 'FALLING';
  return 'STABLE';
}

/**
 * Full snapshot calculator combining all components with separated input/estimated/calculated data
 */
function calculateCongestionSnapshot({
  junctionId,
  observedSpeed,
  referenceSpeed,
  trafficVolume = null,
  previousScore = null,
  history = [],
  provider = 'TOMTOM',
  timestamp = new Date(),
}) {
  const rawScore = calculateCongestionScore(observedSpeed, referenceSpeed);
  const congestionScore = rawScore !== null ? rawScore : 0;
  const severity = classifySeverity(congestionScore);
  const recurrence = calculateRecurrenceIndex(history);
  const priority = calculatePriorityScore(
    congestionScore,
    recurrence.recurrenceIndex,
    recurrence.isProvisional
  );
  const trend = detectTrend(congestionScore, previousScore);

  return {
    junctionId,
    timestamp: timestamp instanceof Date ? timestamp.toISOString() : new Date(timestamp).toISOString(),
    // Measured inputs
    measured: {
      observedSpeedKmph: observedSpeed,
      referenceSpeedKmph: referenceSpeed,
      trafficVolume: trafficVolume,
      provider,
    },
    // Calculated scores
    calculated: {
      congestionScore,
      severity,
      recurrenceIndex: recurrence.recurrenceIndex,
      recurrenceProvisional: recurrence.isProvisional,
      recurrenceDetails: recurrence.reason,
      priorityScore: priority.priorityScore,
      priorityFormula: priority.formula,
      trend,
    },
    // Metadata
    meta: {
      calculationTimestamp: new Date().toISOString(),
      heuristicModel: 'ratio-clamp-v1',
      heuristicLimitationNotice: 'Derived from speed ratio heuristic; does not fabricate unobserved traffic volume.',
    },
  };
}

module.exports = {
  SEVERITY_THRESHOLDS,
  MIN_OBSERVATIONS_FOR_RECURRENCE,
  CONGESTION_REC_THRESHOLD,
  clamp,
  calculateCongestionScore,
  classifySeverity,
  calculateRecurrenceIndex,
  calculatePriorityScore,
  detectTrend,
  calculateCongestionSnapshot,
};
