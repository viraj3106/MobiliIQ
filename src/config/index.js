const dotenv = require('dotenv');
const { z } = require('zod');

dotenv.config();

const configSchema = z.object({
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().optional().default(''),
  TOMTOM_API_KEY: z.string().optional().default(''),
  TRAFFIC_POLL_INTERVAL_SECONDS: z.coerce.number().default(60),
  JWT_SECRET: z.string().default('mobiliiq_jwt_super_secret_key_change_in_production_2026'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  ALLOWED_ORIGINS: z.string().default('http://localhost:3001,http://127.0.0.1:3001'),
  DEMO_MODE: z.preprocess((val) => val === true || val === 'true' || val === '1', z.boolean()).default(true),
  REAL_CAD_INTEGRATION_URL: z.string().optional().default(''),
  REAL_CAD_INTEGRATION_TOKEN: z.string().optional().default(''),
});

const parsed = configSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid configuration in environment:', parsed.error.format());
  process.exit(1);
}

const config = {
  ...parsed.data,
  allowedOriginsList: parsed.data.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean),
};

module.exports = config;
