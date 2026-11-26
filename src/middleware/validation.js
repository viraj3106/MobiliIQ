const { z } = require('zod');

function validate(schema, source = 'body') {
  return (req, res, next) => {
    try {
      const dataToValidate = req[source];
      const parsed = schema.parse(dataToValidate);
      req[source] = parsed;
      next();
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Request payload or parameters failed validation schema.',
          code: 'VALIDATION_FAILED',
          issues: err.errors.map((e) => ({
            path: e.path.join('.'),
            message: e.message,
            code: e.code,
          })),
        });
      }
      next(err);
    }
  };
}

const junctionFilterSchema = z.object({
  division: z.enum(['Central', 'South', 'West', 'East', 'North']).optional(),
  severity: z.enum(['LOW', 'MODERATE', 'HIGH', 'CRITICAL', 'ALL']).optional(),
  corridor: z.string().optional(),
  limit: z.coerce.number().min(1).max(100).default(50),
  offset: z.coerce.number().min(0).default(0),
});

const junctionIdParamSchema = z.object({
  id: z.string().min(1, 'Junction ID is required'),
});

const dispatchCreateSchema = z.object({
  junctionId: z.string().min(1, 'Target junction ID is required'),
  unitId: z.string().optional(),
  notes: z.string().max(500).optional().default(''),
  allowSimulated: z.boolean().optional().default(false),
});

const dispatchStatusUpdateSchema = z.object({
  status: z.enum(['ASSIGNED', 'ACKNOWLEDGED', 'EN_ROUTE', 'ON_SCENE', 'RESOLVED', 'CANCELLED']),
  notes: z.string().max(500).optional(),
});

const telemetryIngestSchema = z.object({
  unitId: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  timestamp: z.string().datetime().optional(),
  isSimulated: z.boolean().default(false),
  telemetrySource: z.string().default('HARDWARE_GPS'),
});

const authLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const authRegisterSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['ADMIN', 'OPERATOR', 'VIEWER']).default('OPERATOR'),
});

const historyQuerySchema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  limit: z.coerce.number().min(1).max(200).default(50),
});

module.exports = {
  validate,
  junctionFilterSchema,
  junctionIdParamSchema,
  dispatchCreateSchema,
  dispatchStatusUpdateSchema,
  telemetryIngestSchema,
  authLoginSchema,
  authRegisterSchema,
  historyQuerySchema,
};
