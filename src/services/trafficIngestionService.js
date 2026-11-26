const { TomTomTrafficProvider } = require('./providers/tomtomTrafficProvider');
const { calculateCongestionSnapshot } = require('./congestionEngine');
const { BENGALURU_JUNCTIONS } = require('../data/junctionsRegistry');
const { getPrisma } = require('../db/prismaClient');
const config = require('../config');

class TrafficIngestionService {
  constructor(provider = null, broadcaster = null) {
    this.provider = provider || new TomTomTrafficProvider({ apiKey: config.TOMTOM_API_KEY });
    this.broadcaster = broadcaster;
    this.isIngesting = false;
    this.lastIngestionTime = null;
    this.lastIngestionStatus = 'idle';
    this.lastError = null;
    this.latestSnapshots = new Map();
  }

  setBroadcaster(fn) {
    this.broadcaster = fn;
  }

  async runCycle() {
    if (this.isIngesting) {
      console.warn('[IngestionService] Previous ingestion cycle still running; skipping overlapping cycle.');
      return { skipped: true, reason: 'OVERLAPPING_CYCLE' };
    }

    this.isIngesting = true;
    const startTime = Date.now();
    const prisma = getPrisma();

    try {
      const configStatus = await this.provider.checkConfiguration();
      if (!configStatus.configured) {
        this.lastIngestionStatus = 'provider_not_configured';
        this.lastError = configStatus.details;
        return {
          status: 'provider_not_configured',
          details: configStatus.details,
          persistedCount: 0,
        };
      }

      const observations = await this.provider.fetchObservations(BENGALURU_JUNCTIONS);
      const persistedSnapshots = [];

      for (const obs of observations) {
        let history = [];
        let previousScore = null;

        if (prisma) {
          try {
            const pastObservations = await prisma.trafficObservation.findMany({
              where: { junctionId: obs.junctionId },
              orderBy: { observationTimestamp: 'desc' },
              take: 10,
              select: { calculatedCongestionScore: true, observationTimestamp: true },
            });
            history = pastObservations.map((p) => ({
              congestionScore: p.calculatedCongestionScore,
              timestamp: p.observationTimestamp,
            }));
            if (pastObservations.length > 0) {
              previousScore = pastObservations[0].calculatedCongestionScore;
            }
          } catch (dbErr) {
            // DB not reachable
          }
        }

        const snapshot = calculateCongestionSnapshot({
          junctionId: obs.junctionId,
          observedSpeed: obs.observedSpeed,
          referenceSpeed: obs.referenceSpeed,
          trafficVolume: obs.trafficVolume,
          previousScore,
          history,
          provider: obs.sourceProvider,
          timestamp: obs.observationTimestamp,
        });

        this.latestSnapshots.set(obs.junctionId, snapshot);
        persistedSnapshots.push(snapshot);

        if (prisma) {
          try {
            await prisma.trafficObservation.create({
              data: {
                junctionId: obs.junctionId,
                observedSpeed: obs.observedSpeed,
                referenceSpeed: obs.referenceSpeed,
                trafficVolume: obs.trafficVolume,
                calculatedCongestionScore: snapshot.calculated.congestionScore,
                sourceProvider: obs.sourceProvider,
                observationTimestamp: obs.observationTimestamp,
                ingestionTimestamp: obs.ingestionTimestamp,
                dataQuality: obs.dataQuality,
                rawProviderReference: obs.rawProviderReference,
              },
            });

            await prisma.congestionSnapshot.create({
              data: {
                junctionId: obs.junctionId,
                congestionScore: snapshot.calculated.congestionScore,
                severity: snapshot.calculated.severity,
                recurrenceIndex: snapshot.calculated.recurrenceIndex,
                priorityScore: snapshot.calculated.priorityScore,
                trend: snapshot.calculated.trend,
                calculationTimestamp: new Date(snapshot.meta.calculationTimestamp),
                confidenceMetadata: {
                  provider: obs.sourceProvider,
                  recurrenceProvisional: snapshot.calculated.recurrenceProvisional,
                },
              },
            });
          } catch (err) {
            // Log DB write error without breaking overall loop
          }
        }
      }

      this.lastIngestionTime = new Date();
      this.lastIngestionStatus = 'success';
      this.lastError = null;

      if (this.broadcaster && persistedSnapshots.length > 0) {
        this.broadcaster('TRAFFIC_UPDATE', {
          count: persistedSnapshots.length,
          timestamp: this.lastIngestionTime.toISOString(),
          provider: this.provider.name,
          snapshots: persistedSnapshots,
        });
      }

      return {
        status: 'success',
        durationMs: Date.now() - startTime,
        persistedCount: persistedSnapshots.length,
        timestamp: this.lastIngestionTime.toISOString(),
      };
    } catch (err) {
      this.lastIngestionStatus = 'error';
      this.lastError = err.message;
      return {
        status: 'error',
        error: err.message,
      };
    } finally {
      this.isIngesting = false;
    }
  }

  getStatus() {
    const providerHealth = this.provider.getHealth();
    return {
      provider: providerHealth,
      ingestion: {
        lastRunTime: this.lastIngestionTime ? this.lastIngestionTime.toISOString() : null,
        status: this.lastIngestionStatus,
        lastError: this.lastError,
        isRunning: this.isIngesting,
        cachedSnapshotsCount: this.latestSnapshots.size,
      },
    };
  }

  getSnapshotForJunction(junctionId) {
    return this.latestSnapshots.get(junctionId) || null;
  }

  getAllLatestSnapshots() {
    return Array.from(this.latestSnapshots.values());
  }
}

const instance = new TrafficIngestionService();

module.exports = {
  TrafficIngestionService,
  default: instance,
  trafficIngestionService: instance,
};
