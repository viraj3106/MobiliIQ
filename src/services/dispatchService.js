const { getPrisma } = require('../db/prismaClient');
const { BENGALURU_JUNCTIONS, INITIAL_FIELD_UNITS } = require('../data/junctionsRegistry');
const config = require('../config');

function calculateHaversineDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

const inMemoryDispatches = [];
const inMemoryUnits = JSON.parse(JSON.stringify(INITIAL_FIELD_UNITS));
const inMemoryAuditLogs = [];
let dispatchCounter = 1;

class DispatchService {
  constructor(broadcastCallback = null) {
    this.broadcastCallback = broadcastCallback;
  }

  setBroadcaster(fn) {
    this.broadcastCallback = fn;
  }

  async getUnits() {
    const prisma = getPrisma();
    if (prisma) {
      try {
        const units = await prisma.fieldUnit.findMany({
          orderBy: { callSign: 'asc' },
        });
        if (units.length > 0) return units;
      } catch (err) {
        // Fall back to memory
      }
    }
    return inMemoryUnits;
  }

  async getUnitById(unitId) {
    const prisma = getPrisma();
    if (prisma) {
      try {
        const unit = await prisma.fieldUnit.findUnique({
          where: { id: unitId },
        });
        if (unit) return unit;
      } catch (err) {
        // Fallback
      }
    }
    return inMemoryUnits.find((u) => u.id === unitId) || null;
  }

  async findNearestAvailableUnit(targetLat, targetLng, { allowSimulated = false } = {}) {
    const allUnits = await this.getUnits();
    
    const candidates = allUnits.filter((u) => {
      if (u.status !== 'AVAILABLE') return false;
      if (u.currentLat === null || u.currentLng === null) return false;
      if (!config.DEMO_MODE && u.isSimulated) return false;
      if (!allowSimulated && u.isSimulated && !config.DEMO_MODE) return false;
      return true;
    });

    if (candidates.length === 0) {
      return null;
    }

    let nearest = null;
    let minDistance = Infinity;

    for (const unit of candidates) {
      const dist = calculateHaversineDistanceKm(targetLat, targetLng, unit.currentLat, unit.currentLng);
      if (dist < minDistance) {
        minDistance = dist;
        nearest = { ...unit, distanceKm: dist };
      }
    }

    return nearest;
  }

  async createDispatch({
    junctionId,
    unitId = null,
    operator = { id: 'SYSTEM', name: 'Duty Operator', role: 'OPERATOR' },
    notes = '',
    allowSimulated = false,
  }) {
    const junction = BENGALURU_JUNCTIONS.find((j) => j.id === junctionId);
    if (!junction) {
      throw new Error(`Invalid target junction ID: ${junctionId}`);
    }

    const prisma = getPrisma();

    if (prisma) {
      try {
        return await prisma.$transaction(async (tx) => {
          let selectedUnit = null;

          if (unitId) {
            selectedUnit = await tx.fieldUnit.findUnique({ where: { id: unitId } });
            if (!selectedUnit) {
              throw new Error(`Field unit ${unitId} not found.`);
            }
            if (selectedUnit.status !== 'AVAILABLE') {
              const err = new Error(`Field unit ${selectedUnit.callSign} is not available (status: ${selectedUnit.status}).`);
              err.code = 'UNIT_UNAVAILABLE';
              throw err;
            }
          } else {
            const availableUnits = await tx.fieldUnit.findMany({
              where: { status: 'AVAILABLE' },
            });
            const valid = availableUnits.filter((u) => (config.DEMO_MODE ? true : !u.isSimulated));
            if (valid.length === 0) {
              const err = new Error('No eligible field units available for deployment.');
              err.code = 'NO_UNITS_AVAILABLE';
              throw err;
            }

            let minD = Infinity;
            for (const u of valid) {
              const d = calculateHaversineDistanceKm(junction.lat, junction.lng, u.currentLat, u.currentLng);
              if (d < minD) {
                minD = d;
                selectedUnit = u;
              }
            }
          }

          if (selectedUnit.isSimulated && !config.DEMO_MODE && !allowSimulated) {
            const err = new Error('Simulated unit dispatch is disabled in production mode.');
            err.code = 'SIMULATION_PROHIBITED';
            throw err;
          }

          const updatedUnit = await tx.fieldUnit.update({
            where: { id: selectedUnit.id, status: 'AVAILABLE' },
            data: {
              status: 'DISPATCHED',
              currentAssignment: junctionId,
            },
          });

          const dispatch = await tx.dispatch.create({
            data: {
              junctionId,
              fieldUnitId: updatedUnit.id,
              requestedByOperator: operator.name || operator.id,
              operatorId: operator.id,
              dispatchStatus: 'ASSIGNED',
              assignmentTimestamp: new Date(),
              isSimulated: updatedUnit.isSimulated || config.DEMO_MODE,
              notes,
              auditMetadata: {
                operatorRole: operator.role,
                junctionName: junction.name,
                unitCallSign: updatedUnit.callSign,
                realCadIntegrationConfigured: Boolean(config.REAL_CAD_INTEGRATION_URL),
                disclaimer: 'Database assignment recorded. Not an external CAD confirmation.',
              },
            },
            include: {
              fieldUnit: true,
            },
          });

          await tx.auditLog.create({
            data: {
              action: 'DISPATCH_CREATED',
              entityType: 'Dispatch',
              entityId: dispatch.id,
              performedBy: operator.name || operator.id,
              operatorRole: operator.role,
              details: {
                dispatchId: dispatch.id,
                junctionId,
                junctionName: junction.name,
                unitId: updatedUnit.id,
                unitCallSign: updatedUnit.callSign,
                isSimulated: dispatch.isSimulated,
              },
            },
          });

          if (this.broadcastCallback) {
            this.broadcastCallback('DISPATCH_ASSIGNED', { dispatch, unit: updatedUnit });
          }

          return dispatch;
        });
      } catch (err) {
        if (err.code === 'UNIT_UNAVAILABLE' || err.code === 'NO_UNITS_AVAILABLE' || err.code === 'SIMULATION_PROHIBITED') {
          throw err;
        }
      }
    }

    // In-memory atomic allocation
    let selectedUnit = null;

    if (unitId) {
      selectedUnit = inMemoryUnits.find((u) => u.id === unitId);
      if (!selectedUnit) {
        throw new Error(`Field unit ${unitId} not found.`);
      }
      if (selectedUnit.status !== 'AVAILABLE') {
        const err = new Error(`Field unit ${selectedUnit.callSign} is not available (status: ${selectedUnit.status}).`);
        err.code = 'UNIT_UNAVAILABLE';
        throw err;
      }
    } else {
      const nearest = await this.findNearestAvailableUnit(junction.lat, junction.lng, { allowSimulated });
      if (!nearest) {
        const err = new Error('No eligible field units available for deployment.');
        err.code = 'NO_UNITS_AVAILABLE';
        throw err;
      }
      selectedUnit = inMemoryUnits.find((u) => u.id === nearest.id);
    }

    if (selectedUnit.isSimulated && !config.DEMO_MODE && !allowSimulated) {
      const err = new Error('Simulated unit dispatch is disabled in production mode.');
      err.code = 'SIMULATION_PROHIBITED';
      throw err;
    }

    selectedUnit.status = 'DISPATCHED';
    selectedUnit.currentAssignment = junctionId;

    const dispatchRecord = {
      id: `DISPATCH-${String(dispatchCounter++).padStart(4, '0')}`,
      junctionId,
      junctionName: junction.name,
      fieldUnitId: selectedUnit.id,
      fieldUnitCallSign: selectedUnit.callSign,
      requestedByOperator: operator.name || operator.id,
      operatorId: operator.id,
      dispatchStatus: 'ASSIGNED',
      assignmentTimestamp: new Date().toISOString(),
      acknowledgementTimestamp: null,
      completionTimestamp: null,
      isSimulated: selectedUnit.isSimulated || config.DEMO_MODE,
      notes,
      auditMetadata: {
        operatorRole: operator.role,
        realCadIntegrationConfigured: Boolean(config.REAL_CAD_INTEGRATION_URL),
        disclaimer: 'Database assignment recorded. Not an external CAD confirmation.',
      },
    };

    inMemoryDispatches.unshift(dispatchRecord);

    inMemoryAuditLogs.push({
      id: `AUDIT-${Date.now()}`,
      action: 'DISPATCH_CREATED',
      entityId: dispatchRecord.id,
      performedBy: operator.name || operator.id,
      timestamp: new Date().toISOString(),
    });

    if (this.broadcastCallback) {
      this.broadcastCallback('DISPATCH_ASSIGNED', { dispatch: dispatchRecord, unit: selectedUnit });
    }

    return dispatchRecord;
  }

  async updateDispatchStatus(dispatchId, newStatus, { operator = { name: 'OPERATOR' }, notes = '' } = {}) {
    const validTransitions = ['ASSIGNED', 'ACKNOWLEDGED', 'EN_ROUTE', 'ON_SCENE', 'RESOLVED', 'CANCELLED'];
    if (!validTransitions.includes(newStatus)) {
      throw new Error(`Invalid dispatch status: ${newStatus}`);
    }

    const prisma = getPrisma();
    if (prisma) {
      try {
        const updated = await prisma.dispatch.update({
          where: { id: dispatchId },
          data: {
            dispatchStatus: newStatus,
            ...(newStatus === 'ACKNOWLEDGED' ? { acknowledgementTimestamp: new Date() } : {}),
            ...(newStatus === 'RESOLVED' || newStatus === 'CANCELLED' ? { completionTimestamp: new Date() } : {}),
            ...(notes ? { notes } : {}),
          },
          include: { fieldUnit: true },
        });

        if (newStatus === 'RESOLVED' || newStatus === 'CANCELLED') {
          await prisma.fieldUnit.update({
            where: { id: updated.fieldUnitId },
            data: { status: 'AVAILABLE', currentAssignment: null },
          });
        }

        if (this.broadcastCallback) {
          this.broadcastCallback('DISPATCH_STATUS_CHANGED', { dispatch: updated });
        }

        return updated;
      } catch (err) {
        // Fallback
      }
    }

    const dispatch = inMemoryDispatches.find((d) => d.id === dispatchId);
    if (!dispatch) {
      throw new Error(`Dispatch ${dispatchId} not found.`);
    }

    dispatch.dispatchStatus = newStatus;
    if (newStatus === 'ACKNOWLEDGED') {
      dispatch.acknowledgementTimestamp = new Date().toISOString();
    }
    if (newStatus === 'RESOLVED' || newStatus === 'CANCELLED') {
      dispatch.completionTimestamp = new Date().toISOString();
      const unit = inMemoryUnits.find((u) => u.id === dispatch.fieldUnitId);
      if (unit) {
        unit.status = 'AVAILABLE';
        unit.currentAssignment = null;
      }
    }
    if (notes) dispatch.notes = notes;

    if (this.broadcastCallback) {
      this.broadcastCallback('DISPATCH_STATUS_CHANGED', { dispatch });
    }

    return dispatch;
  }

  async getDispatches({ limit = 50 } = {}) {
    const prisma = getPrisma();
    if (prisma) {
      try {
        const dispatches = await prisma.dispatch.findMany({
          orderBy: { assignmentTimestamp: 'desc' },
          take: limit,
          include: { fieldUnit: true },
        });
        if (dispatches.length > 0) return dispatches;
      } catch (err) {
        // Fallback
      }
    }
    return inMemoryDispatches.slice(0, limit);
  }

  async resetAllDispatches() {
    const prisma = getPrisma();
    if (prisma) {
      try {
        await prisma.dispatch.deleteMany({});
        await prisma.fieldUnit.updateMany({
          data: { status: 'AVAILABLE', currentAssignment: null },
        });
      } catch (err) {
        // Fallback
      }
    }
    inMemoryDispatches.length = 0;
    for (const u of inMemoryUnits) {
      u.status = 'AVAILABLE';
      u.currentAssignment = null;
    }
  }
}

module.exports = {
  calculateHaversineDistanceKm,
  DispatchService,
  default: new DispatchService(),
  dispatchService: new DispatchService(),
};
