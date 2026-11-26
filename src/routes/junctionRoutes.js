const { Router } = require('express');
const { BENGALURU_JUNCTIONS } = require('../data/junctionsRegistry');
const { validate, junctionFilterSchema, junctionIdParamSchema, historyQuerySchema } = require('../middleware/validation');
const { default: trafficIngestionService } = require('../services/trafficIngestionService');
const analyticsService = require('../services/analyticsService');
const { getPrisma } = require('../db/prismaClient');

const router = Router();

router.get('/junctions', validate(junctionFilterSchema, 'query'), async (req, res) => {
  const { division, severity, corridor, limit, offset } = req.query;

  let junctions = BENGALURU_JUNCTIONS;

  if (division) {
    junctions = junctions.filter((j) => j.division.toLowerCase() === division.toLowerCase());
  }
  if (corridor) {
    junctions = junctions.filter((j) => j.corridor.toLowerCase().includes(corridor.toLowerCase()));
  }

  const enriched = junctions.map((j) => {
    const liveSnapshot = trafficIngestionService.getSnapshotForJunction(j.id);
    return {
      id: j.id,
      name: j.name,
      corridor: j.corridor,
      division: j.division,
      coordinates: { lat: j.lat, lng: j.lng },
      freeFlowSpeedKmph: j.freeFlowSpeed,
      isActive: j.isActive,
      liveObservation: liveSnapshot
        ? {
            observedSpeedKmph: liveSnapshot.measured.observedSpeedKmph,
            congestionScore: liveSnapshot.calculated.congestionScore,
            severity: liveSnapshot.calculated.severity,
            trend: liveSnapshot.calculated.trend,
            priorityScore: liveSnapshot.calculated.priorityScore,
            dataQuality: liveSnapshot.measured.provider,
            timestamp: liveSnapshot.timestamp,
          }
        : null,
    };
  });

  let filtered = enriched;
  if (severity && severity !== 'ALL') {
    filtered = enriched.filter((j) => j.liveObservation?.severity === severity);
  }

  const paginated = filtered.slice(offset, offset + limit);

  res.json({
    total: filtered.length,
    offset,
    limit,
    junctions: paginated,
  });
});

router.get('/junctions/:id', validate(junctionIdParamSchema, 'params'), (req, res) => {
  const { id } = req.params;
  const junction = BENGALURU_JUNCTIONS.find((j) => j.id === id || j.name.toLowerCase() === id.toLowerCase());

  if (!junction) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Junction with ID '${id}' not found.`,
      code: 'JUNCTION_NOT_FOUND',
    });
  }

  const snapshot = trafficIngestionService.getSnapshotForJunction(junction.id);

  res.json({
    junction: {
      id: junction.id,
      name: junction.name,
      corridor: junction.corridor,
      division: junction.division,
      coordinates: { lat: junction.lat, lng: junction.lng },
      freeFlowSpeedKmph: junction.freeFlowSpeed,
      isActive: junction.isActive,
    },
    intelligence: snapshot || {
      status: 'NO_LIVE_OBSERVATION',
      message: 'No live external traffic feed received for this junction yet.',
    },
  });
});

router.get('/junctions/:id/history', validate(junctionIdParamSchema, 'params'), validate(historyQuerySchema, 'query'), async (req, res) => {
  const { id } = req.params;
  const { from, to, limit } = req.query;

  const history = await analyticsService.getJunctionHistory(id, { from, to, limit });
  res.json(history);
});

module.exports = router;
