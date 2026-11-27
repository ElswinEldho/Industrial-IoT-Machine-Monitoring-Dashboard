import { ConflictError, ValidationError } from '../../../../core/index.js';

export const MACHINE_STATUSES = Object.freeze(['running', 'idle', 'fault']);

/**
 * Machine Domain Entity.
 * Pure domain representation with zero framework or persistence dependencies.
 */
export class Machine {
  constructor({
    id,
    name,
    status,
    temperature,
    vibration,
    lastUpdated,
    floorId = null,
    isAcknowledged = false,
    acknowledgedAt = null,
  }) {
    if (!id || typeof id !== 'string' || !id.trim()) {
      throw new ValidationError('Machine ID is required.');
    }
    if (!name || typeof name !== 'string' || !name.trim()) {
      throw new ValidationError('Machine name is required.');
    }
    if (!MACHINE_STATUSES.includes(status)) {
      throw new ValidationError(`Invalid machine status: '${status}'. Must be one of: ${MACHINE_STATUSES.join(', ')}.`);
    }

    this.id = id.trim();
    this.name = name.trim();
    this.status = status;
    this.temperature = Number(temperature);
    this.vibration = Number(vibration);
    this.lastUpdated = lastUpdated || new Date().toISOString();
    this.floorId = floorId ?? null;
    this.isAcknowledged = Boolean(isAcknowledged);
    this.acknowledgedAt = acknowledgedAt
      ? acknowledgedAt instanceof Date
        ? acknowledgedAt.toISOString()
        : acknowledgedAt
      : null;
  }

  acknowledgeFault() {
    if (this.status !== 'fault') {
      throw new ValidationError('Only machines currently in fault status can be acknowledged.');
    }
    if (this.isAcknowledged) {
      throw new ConflictError(`Fault on machine '${this.id}' has already been acknowledged.`);
    }

    this.isAcknowledged = true;
    this.acknowledgedAt = new Date().toISOString();
    return this;
  }

  updateStatus(nextStatus) {
    if (!MACHINE_STATUSES.includes(nextStatus)) {
      throw new ValidationError(
        `Invalid machine status: '${nextStatus}'. Must be one of: ${MACHINE_STATUSES.join(', ')}.`
      );
    }

    if (nextStatus !== 'fault') {
      this.isAcknowledged = false;
      this.acknowledgedAt = null;
    }

    this.status = nextStatus;
    this.lastUpdated = new Date().toISOString();
    return this;
  }

  updateDetails({ name, floorId }) {
    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        throw new ValidationError('Machine name cannot be empty.');
      }
      this.name = name.trim();
    }
    if (floorId !== undefined) {
      this.floorId = floorId;
    }
    this.lastUpdated = new Date().toISOString();
    return this;
  }
}
