const { Router } = require('express');
const analyticsService = require('../services/analyticsService');

const router = Router();

router.get('/analytics/peak-hours', async (req, res) => {
  const { division, days } = req.query;
  const daysBack = days ? parseInt(days, 10) : 7;

  const result = await analyticsService.getPeakHours({
    division: division || null,
    daysBack: Number.isNaN(daysBack) ? 7 : daysBack,
  });

  res.json(result);
});

router.get('/analytics/corridors', async (req, res) => {
  const result = await analyticsService.getCorridorSummaries();
  res.json(result);
});

router.get('/analytics/critical', async (req, res) => {
  const { limit } = req.query;
  const result = await analyticsService.getFrequentlyCriticalJunctions({
    limit: limit ? parseInt(limit, 10) : 5,
  });
  res.json(result);
});

module.exports = router;
