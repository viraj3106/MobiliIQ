const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { BENGALURU_JUNCTIONS, INITIAL_FIELD_UNITS } = require('../src/data/junctionsRegistry');

const prisma = new PrismaClient();

async function main() {
  console.log('[Seed] Seeding MobiliiQ PostgreSQL database...');

  console.log(`[Seed] Seeding ${BENGALURU_JUNCTIONS.length} canonical junctions...`);
  for (const jnc of BENGALURU_JUNCTIONS) {
    await prisma.junction.upsert({
      where: { id: jnc.id },
      update: {
        name: jnc.name,
        roadCorridor: jnc.corridor,
        division: jnc.division,
        latitude: jnc.lat,
        longitude: jnc.lng,
        isActive: jnc.isActive,
      },
      create: {
        id: jnc.id,
        name: jnc.name,
        roadCorridor: jnc.corridor,
        division: jnc.division,
        latitude: jnc.lat,
        longitude: jnc.lng,
        isActive: jnc.isActive,
      },
    });
  }

  console.log('[Seed] Seeding default operator and administrative users...');
  const salt = await bcrypt.genSalt(10);
  const users = [
    {
      id: 'USER-ADMIN',
      name: 'Chief Traffic Officer',
      email: 'admin@mobiliiq.gov',
      password: 'admin123',
      role: 'ADMIN',
    },
    {
      id: 'USER-OP-1',
      name: 'Traffic Controller Sharma',
      email: 'operator@mobiliiq.gov',
      password: 'operator123',
      role: 'OPERATOR',
    },
    {
      id: 'USER-VIEWER',
      name: 'Transport Analyst Rao',
      email: 'viewer@mobiliiq.gov',
      password: 'viewer123',
      role: 'VIEWER',
    },
  ];

  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, salt);
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        passwordHash,
        role: u.role,
        isActive: true,
      },
      create: {
        id: u.id,
        name: u.name,
        email: u.email,
        passwordHash,
        role: u.role,
        isActive: true,
      },
    });
  }

  console.log(`[Seed] Seeding ${INITIAL_FIELD_UNITS.length} field units (demarcated as simulated)...`);
  for (const unit of INITIAL_FIELD_UNITS) {
    await prisma.fieldUnit.upsert({
      where: { id: unit.id },
      update: {
        callSign: unit.callSign,
        unitType: unit.unitType,
        currentLat: unit.currentLat,
        currentLng: unit.currentLng,
        status: unit.status,
        isSimulated: unit.isSimulated,
        telemetrySource: unit.telemetrySource,
      },
      create: {
        id: unit.id,
        callSign: unit.callSign,
        unitType: unit.unitType,
        currentLat: unit.currentLat,
        currentLng: unit.currentLng,
        status: unit.status,
        isSimulated: unit.isSimulated,
        telemetrySource: unit.telemetrySource,
      },
    });
  }

  await prisma.trafficProviderState.upsert({
    where: { providerName: 'TOMTOM' },
    update: {
      status: 'provider_not_configured',
      errorMessage: 'TOMTOM_API_KEY environment variable pending provision.',
    },
    create: {
      providerName: 'TOMTOM',
      status: 'provider_not_configured',
      errorMessage: 'TOMTOM_API_KEY environment variable pending provision.',
    },
  });

  console.log('[Seed] Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('[Seed] Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
