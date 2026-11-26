const { TrafficProviderInterface } = require('./trafficProviderInterface');
const { calculateCongestionScore } = require('../congestionEngine');

class TomTomTrafficProvider extends TrafficProviderInterface {
  constructor(options = {}) {
    super('TOMTOM');
    this.apiKey = options.apiKey !== undefined ? options.apiKey : (process.env.TOMTOM_API_KEY || '');
    this.timeoutMs = options.timeoutMs || 8000;
    this.cacheTtlMs = options.cacheTtlMs || 45000;
    this.cache = new Map();
    
    this.lastSuccessTimestamp = null;
    this.lastError = null;
    this.requestCount = 0;
    this.successCount = 0;
    this.errorCount = 0;
  }

  async checkConfiguration() {
    if (!this.apiKey || this.apiKey.trim() === '') {
      return {
        configured: false,
        status: 'provider_not_configured',
        details: 'TOMTOM_API_KEY is not defined in environment variables. Live provider polling is suspended.',
      };
    }
    return {
      configured: true,
      status: 'ready',
      details: 'TomTom Traffic Flow API key is provisioned.',
    };
  }

  isValidCoordinate(lat, lng) {
    return (
      typeof lat === 'number' &&
      typeof lng === 'number' &&
      !Number.isNaN(lat) &&
      !Number.isNaN(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  }

  async fetchPointFlow(lat, lng) {
    if (!this.isValidCoordinate(lat, lng)) {
      throw new Error(`Invalid geographic coordinates: lat=${lat}, lng=${lng}`);
    }

    const cacheKey = `${lat.toFixed(5)},${lng.toFixed(5)}`;
    const now = Date.now();
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.data;
    }

    const url = `https://api.tomtom.com/traffic/services/4/flowSegmentData/relative0/10/json?point=${lat},${lng}&unit=KMPH&key=${encodeURIComponent(this.apiKey)}`;

    let attempts = 0;
    const maxAttempts = 2;
    let delay = 500;

    while (attempts < maxAttempts) {
      attempts++;
      this.requestCount++;
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'MobiliiQ-TrafficDashboard/1.0',
          },
        });

        clearTimeout(timeoutId);

        if (response.status === 429) {
          this.errorCount++;
          this.lastError = 'TomTom rate limit reached (HTTP 429). Backing off.';
          if (attempts < maxAttempts) {
            await new Promise((r) => setTimeout(r, delay * 2));
            continue;
          }
          return null;
        }

        if (response.status === 403 || response.status === 401) {
          this.errorCount++;
          this.lastError = `TomTom API authorization failed (HTTP ${response.status}). Verify TOMTOM_API_KEY.`;
          return null;
        }

        if (!response.ok) {
          this.errorCount++;
          this.lastError = `TomTom API responded with HTTP ${response.status}: ${response.statusText}`;
          return null;
        }

        const json = await response.json();
        const flowData = json?.flowSegmentData;

        if (!flowData) {
          this.lastError = 'Invalid TomTom response structure: missing flowSegmentData';
          return null;
        }

        this.cache.set(cacheKey, {
          data: flowData,
          expiresAt: now + this.cacheTtlMs,
        });

        this.successCount++;
        this.lastSuccessTimestamp = new Date();
        this.lastError = null;
        return flowData;
      } catch (err) {
        this.errorCount++;
        if (err.name === 'AbortError') {
          this.lastError = `TomTom request timed out after ${this.timeoutMs}ms`;
        } else {
          this.lastError = `TomTom network error: ${err.message}`;
        }

        if (attempts < maxAttempts) {
          await new Promise((r) => setTimeout(r, delay));
          delay *= 2;
        }
      }
    }

    return null;
  }

  normalizeObservation(junctionId, flowData) {
    if (!flowData) return null;

    const observedSpeed = typeof flowData.currentSpeed === 'number' ? flowData.currentSpeed : null;
    const referenceSpeed = typeof flowData.freeFlowSpeed === 'number' ? flowData.freeFlowSpeed : null;

    if (observedSpeed === null || referenceSpeed === null || observedSpeed < 0 || referenceSpeed <= 0) {
      return null;
    }

    if (observedSpeed > 250 || referenceSpeed > 250) {
      return null;
    }

    const congestionScore = calculateCongestionScore(observedSpeed, referenceSpeed) ?? 0;

    return {
      junctionId,
      observedSpeed,
      referenceSpeed,
      trafficVolume: null,
      calculatedCongestionScore: congestionScore,
      sourceProvider: 'TOMTOM',
      observationTimestamp: new Date(),
      ingestionTimestamp: new Date(),
      dataQuality: (flowData.confidence && flowData.confidence > 0.8) ? 'REAL_TIME' : 'ESTIMATED',
      rawProviderReference: {
        frc: flowData.frc || null,
        currentTravelTime: flowData.currentTravelTime || null,
        freeFlowTravelTime: flowData.freeFlowTravelTime || null,
        confidence: flowData.confidence || null,
        roadClosure: flowData.roadClosure || false,
      },
    };
  }

  async fetchObservations(junctions = []) {
    const configStatus = await this.checkConfiguration();
    if (!configStatus.configured) {
      return [];
    }

    const observations = [];

    for (const junction of junctions) {
      try {
        const flow = await this.fetchPointFlow(junction.lat, junction.lng);
        if (flow) {
          const normalized = this.normalizeObservation(junction.id, flow);
          if (normalized) {
            observations.push(normalized);
          }
        }
      } catch (err) {
        // Individual junction error does not break batch
      }
    }

    return observations;
  }

  getHealth() {
    return {
      providerName: this.name,
      configured: Boolean(this.apiKey && this.apiKey.trim().length > 0),
      status: !this.apiKey ? 'provider_not_configured' : (this.lastError ? 'degraded' : 'healthy'),
      lastSuccess: this.lastSuccessTimestamp ? this.lastSuccessTimestamp.toISOString() : null,
      lastError: this.lastError,
      metrics: {
        requests: this.requestCount,
        successes: this.successCount,
        errors: this.errorCount,
        cachedSegments: this.cache.size,
      },
    };
  }
}

module.exports = {
  TomTomTrafficProvider,
};
