import { ValidationError } from '../../../../core/index.js';

export const MACHINE_STATUSES = Object.freeze(['running', 'idle', 'fault']);

/**
 * Machine Domain Entity.
 * Pure domain representation with zero framework or persistence dependencies.
 */
export class Machine {
  constructor({ id, name, status, temperature, vibration, lastUpdated }) {
    if (!MACHINE_STATUSES.includes(status)) {
      throw new ValidationError(`Invalid machine status: '${status}'. Must be one of: ${MACHINE_STATUSES.join(', ')}.`);
    }

    this.id = id;
    this.name = name;
    this.status = status;
    this.temperature = temperature;
    this.vibration = vibration;
    this.lastUpdated = lastUpdated;
  }

  updateStatus(nextStatus) {
    if (!MACHINE_STATUSES.includes(nextStatus)) {
      throw new ValidationError(
        `Invalid machine status: '${nextStatus}'. Must be one of: ${MACHINE_STATUSES.join(', ')}.`
      );
    }

    this.status = nextStatus;
    this.lastUpdated = new Date().toISOString();
    return this;
  }
}
