const { clamp, classifySeverity } = require('./congestionEngine');
const { BENGALURU_JUNCTIONS } = require('../data/junctionsRegistry');
const { getPrisma } = require('../db/prismaClient');

class AnalyticsService {
  constructor(prisma = null) {
    this.prisma = prisma || getPrisma();
  }

  async getJunctionHistory(junctionId, { from, to, limit = 50 } = {}) {
    const boundedLimit = Math.min(Math.max(limit, 1), 200);
    const prisma = getPrisma();

    if (prisma) {
      try {
        const whereClause = { junctionId };
        if (from || to) {
          whereClause.observationTimestamp = {};
          if (from) whereClause.observationTimestamp.gte = new Date(from);
          if (to) whereClause.observationTimestamp.lte = new Date(to);
        }

        const observations = await prisma.trafficObservation.findMany({
          where: whereClause,
          orderBy: { observationTimestamp: 'desc' },
          take: boundedLimit,
          select: {
            id: true,
            observedSpeed: true,
            referenceSpeed: true,
            calculatedCongestionScore: true,
            sourceProvider: true,
            observationTimestamp: true,
            dataQuality: true,
          },
        });

        return {
          junctionId,
          dataAvailable: observations.length > 0,
          sampleCount: observations.length,
          observations: observations.map((obs) => ({
            timestamp: obs.observationTimestamp.toISOString(),
            speedKmh: obs.observedSpeed,
            freeFlowKmh: obs.referenceSpeed,
            congestionScore: obs.calculatedCongestionScore,
            severity: classifySeverity(obs.calculatedCongestionScore),
            source: obs.sourceProvider,
            quality: obs.dataQuality,
          })),
        };
      } catch (err) {
        // Fall back
      }
    }

    return {
      junctionId,
      dataAvailable: false,
      sampleCount: 0,
      reason: 'No historical observation database connected or no observations recorded yet.',
      observations: [],
    };
  }

  async getPeakHours({ division = null, daysBack = 7 } = {}) {
    const prisma = getPrisma();

    if (prisma) {
      try {
        const sinceDate = new Date();
        sinceDate.setDate(sinceDate.getDate() - daysBack);

        const observations = await prisma.trafficObservation.findMany({
          where: {
            observationTimestamp: { gte: sinceDate },
            ...(division ? { junction: { division } } : {}),
          },
          select: {
            calculatedCongestionScore: true,
            observationTimestamp: true,
          },
        });

        if (observations.length > 0) {
          const hourBuckets = Array.from({ length: 24 }, (_, i) => ({
            hour: i,
            hourLabel: `${i.toString().padStart(2, '0')}:00`,
            totalScore: 0,
            count: 0,
          }));

          for (const obs of observations) {
            const h = new Date(obs.observationTimestamp).getUTCHours();
            hourBuckets[h].totalScore += obs.calculatedCongestionScore;
            hourBuckets[h].count++;
          }

          const processedBuckets = hourBuckets.map((b) => ({
            hour: b.hour,
            hourLabel: b.hourLabel,
            avgCongestion: b.count > 0 ? Math.round(b.totalScore / b.count) : 0,
            sampleSize: b.count,
            hasData: b.count > 0,
          }));

          const peakHours = [...processedBuckets]
            .filter((b) => b.hasData)
            .sort((a, b) => b.avgCongestion - a.avgCongestion)
            .slice(0, 5);

          return {
            dataAvailable: true,
            divisionFilter: division || 'ALL',
            periodDays: daysBack,
            hourlyProfile: processedBuckets,
            peakHours,
          };
        }
      } catch (err) {
        // Fallback
      }
    }

    return {
      dataAvailable: false,
      divisionFilter: division || 'ALL',
      periodDays: daysBack,
      reason: 'Insufficient historical traffic observations to determine empirical peak hours.',
      hourlyProfile: Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        hourLabel: `${i.toString().padStart(2, '0')}:00`,
        avgCongestion: null,
        sampleSize: 0,
        hasData: false,
      })),
      peakHours: [],
    };
  }

  async getCorridorSummaries() {
    const corridorsMap = new Map();

    for (const jnc of BENGALURU_JUNCTIONS) {
      if (!corridorsMap.has(jnc.corridor)) {
        corridorsMap.set(jnc.corridor, {
          name: jnc.corridor,
          division: jnc.division,
          junctionIds: [],
          junctionCount: 0,
        });
      }
      const entry = corridorsMap.get(jnc.corridor);
      entry.junctionIds.push(jnc.id);
      entry.junctionCount++;
    }

    const corridorSummaries = [];
    const prisma = getPrisma();

    for (const [name, corr] of corridorsMap.entries()) {
      if (prisma) {
        try {
          const snapshots = await prisma.congestionSnapshot.findMany({
            where: { junctionId: { in: corr.junctionIds } },
            orderBy: { calculationTimestamp: 'desc' },
            distinct: ['junctionId'],
          });

          if (snapshots.length > 0) {
            const avgCongestion = Math.round(
              snapshots.reduce((sum, s) => sum + s.congestionScore, 0) / snapshots.length
            );
            const criticalCount = snapshots.filter((s) => s.severity === 'CRITICAL').length;
            corridorSummaries.push({
              corridorName: name,
              division: corr.division,
              junctionCount: corr.junctionCount,
              activeObservationCount: snapshots.length,
              avgCongestion,
              severity: classifySeverity(avgCongestion),
              criticalJunctions: criticalCount,
              dataAvailable: true,
            });
            continue;
          }
        } catch (err) {
          // Pass to default
        }
      }

      corridorSummaries.push({
        corridorName: name,
        division: corr.division,
        junctionCount: corr.junctionCount,
        activeObservationCount: 0,
        avgCongestion: null,
        severity: 'LOW',
        criticalJunctions: 0,
        dataAvailable: false,
      });
    }

    return {
      corridors: corridorSummaries,
      timestamp: new Date().toISOString(),
    };
  }

  async getFrequentlyCriticalJunctions({ limit = 5 } = {}) {
    const prisma = getPrisma();

    if (prisma) {
      try {
        const counts = await prisma.congestionSnapshot.groupBy({
          by: ['junctionId'],
          where: { severity: 'CRITICAL' },
          _count: { junctionId: true },
          orderBy: { _count: { junctionId: 'desc' } },
          take: limit,
        });

        if (counts.length > 0) {
          return {
            dataAvailable: true,
            ranking: counts.map((c) => {
              const junction = BENGALURU_JUNCTIONS.find((j) => j.id === c.junctionId);
              return {
                junctionId: c.junctionId,
                name: junction?.name || c.junctionId,
                corridor: junction?.corridor || 'Unknown Corridor',
                criticalEventCount: c._count.junctionId,
              };
            }),
          };
        }
      } catch (err) {
        // Fallback
      }
    }

    return {
      dataAvailable: false,
      reason: 'No critical congestion events logged in persistent storage.',
      ranking: [],
    };
  }
}

module.exports = new AnalyticsService();
