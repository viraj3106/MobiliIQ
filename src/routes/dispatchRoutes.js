const { Router } = require('express');
const { default: dispatchService } = require('../services/dispatchService');
const { validate, dispatchCreateSchema, dispatchStatusUpdateSchema } = require('../middleware/validation');
const { authenticate, requireRole, optionalAuth } = require('../middleware/auth');

const router = Router();

router.get('/dispatches', async (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit, 10) : 50;
  const dispatches = await dispatchService.getDispatches({ limit: Number.isNaN(limit) ? 50 : limit });
  res.json({
    count: dispatches.length,
    dispatches,
  });
});

router.post('/dispatches', optionalAuth, validate(dispatchCreateSchema), async (req, res) => {
  const { junctionId, unitId, notes, allowSimulated } = req.body;
  const operator = req.user || { id: 'ANONYMOUS_OP', name: 'Duty Operator (Demo Session)', role: 'OPERATOR' };

  try {
    const dispatch = await dispatchService.createDispatch({
      junctionId,
      unitId,
      operator,
      notes,
      allowSimulated,
    });

    res.status(201).json({
      message: 'Dispatch created and field unit reserved successfully.',
      dispatch,
    });
  } catch (err) {
    if (err.code === 'UNIT_UNAVAILABLE' || err.code === 'NO_UNITS_AVAILABLE') {
      return res.status(409).json({
        error: 'Conflict',
        message: err.message,
        code: err.code,
      });
    }

    if (err.code === 'SIMULATION_PROHIBITED') {
      return res.status(400).json({
        error: 'Bad Request',
        message: err.message,
        code: err.code,
      });
    }

    res.status(400).json({
      error: 'Dispatch Error',
      message: err.message,
    });
  }
});

router.patch('/dispatches/:id/status', optionalAuth, validate(dispatchStatusUpdateSchema), async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;
  const operator = req.user || { name: 'Duty Operator' };

  try {
    const updated = await dispatchService.updateDispatchStatus(id, status, { operator, notes });
    res.json({
      message: `Dispatch ${id} transitioned to ${status}`,
      dispatch: updated,
    });
  } catch (err) {
    res.status(404).json({
      error: 'Not Found',
      message: err.message,
    });
  }
});

const handleReset = async (req, res) => {
  await dispatchService.resetAllDispatches();
  res.json({
    status: 'success',
    message: 'All dispatch logs cleared and units returned to AVAILABLE status.',
  });
};

router.post('/dispatches/reset', handleReset);
router.post('/reset-dispatch', handleReset);

module.exports = router;
