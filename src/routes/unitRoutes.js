const { Router } = require('express');
const { default: dispatchService } = require('../services/dispatchService');
const { validate, telemetryIngestSchema } = require('../middleware/validation');
const { authenticate, requireRole } = require('../middleware/auth');
const { getPrisma } = require('../db/prismaClient');
const { wsManager } = require('../websocket/connectionManager');

const router = Router();

router.get('/units', async (req, res) => {
  const units = await dispatchService.getUnits();
  res.json({
    count: units.length,
    units,
  });
});

router.get('/units/:id', async (req, res) => {
  const unit = await dispatchService.getUnitById(req.params.id);
  if (!unit) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Field unit '${req.params.id}' not found.`,
      code: 'UNIT_NOT_FOUND',
    });
  }
  res.json(unit);
});

router.post('/units/telemetry', authenticate, requireRole('OPERATOR', 'ADMIN'), validate(telemetryIngestSchema), async (req, res) => {
  const { unitId, lat, lng, timestamp, isSimulated, telemetrySource } = req.body;

  const prisma = getPrisma();
  let updatedUnit = null;

  if (prisma) {
    try {
      updatedUnit = await prisma.fieldUnit.update({
        where: { id: unitId },
        data: {
          currentLat: lat,
          currentLng: lng,
          lastTelemetry: timestamp ? new Date(timestamp) : new Date(),
          isSimulated: Boolean(isSimulated),
          telemetrySource: telemetrySource || 'INTEGRATED_GPS',
        },
      });
    } catch (err) {
      // Fallback
    }
  }

  if (!updatedUnit) {
    const unit = await dispatchService.getUnitById(unitId);
    if (!unit) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Field unit '${unitId}' not registered.`,
      });
    }
    unit.currentLat = lat;
    unit.currentLng = lng;
    unit.lastTelemetry = timestamp || new Date().toISOString();
    unit.isSimulated = Boolean(isSimulated);
    unit.telemetrySource = telemetrySource || 'INTEGRATED_GPS';
    updatedUnit = unit;
  }

  wsManager.broadcast('TELEMETRY_UPDATE', { unit: updatedUnit });

  res.json({
    message: 'Telemetry updated successfully',
    unit: updatedUnit,
  });
});

module.exports = router;
