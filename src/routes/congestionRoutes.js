const { Router } = require('express');
const { default: trafficIngestionService } = require('../services/trafficIngestionService');
const { BENGALURU_JUNCTIONS } = require('../data/junctionsRegistry');

const router = Router();

router.get('/congestion', (req, res) => {
  const snapshots = trafficIngestionService.getAllLatestSnapshots();

  if (snapshots.length === 0) {
    return res.json({
      status: 'NO_ACTIVE_INGESTION',
      message: 'No live provider observations have been ingested. Connect TOMTOM_API_KEY to start ingestion.',
      snapshots: [],
      count: 0,
    });
  }

  res.json({
    status: 'ACTIVE',
    count: snapshots.length,
    timestamp: new Date().toISOString(),
    snapshots,
  });
});

router.get('/congestion/priority', (req, res) => {
  const snapshots = trafficIngestionService.getAllLatestSnapshots();

  if (snapshots.length === 0) {
    return res.json({
      status: 'AWAITING_INGESTION',
      message: 'No external traffic observations recorded. Priority queue requires live inputs.',
      priorityQueue: [],
    });
  }

  const enriched = snapshots.map((s) => {
    const junction = BENGALURU_JUNCTIONS.find((j) => j.id === s.junctionId);
    return {
      junctionId: s.junctionId,
      name: junction?.name || s.junctionId,
      corridor: junction?.corridor || 'Corridor',
      division: junction?.division || 'Central',
      priorityScore: s.calculated.priorityScore,
      congestionScore: s.calculated.congestionScore,
      severity: s.calculated.severity,
      trend: s.calculated.trend,
      recurrenceIndex: s.calculated.recurrenceIndex,
      recurrenceProvisional: s.calculated.recurrenceProvisional,
      observedSpeedKmph: s.measured.observedSpeedKmph,
      referenceSpeedKmph: s.measured.referenceSpeedKmph,
      provider: s.measured.provider,
      timestamp: s.timestamp,
    };
  });

  enriched.sort((a, b) => b.priorityScore - a.priorityScore);

  res.json({
    status: 'ACTIVE',
    count: enriched.length,
    timestamp: new Date().toISOString(),
    priorityQueue: enriched,
  });
});

module.exports = router;
