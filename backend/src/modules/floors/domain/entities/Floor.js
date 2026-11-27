import { ValidationError } from '../../../../core/index.js';

/**
 * Floor Domain Entity.
 * Pure domain representation with zero framework or persistence dependencies.
 */
export class Floor {
  constructor({ id, name, description = '', createdAt }) {
    if (!id || typeof id !== 'string' || !id.trim()) {
      throw new ValidationError('Floor ID is required.');
    }
    if (!name || typeof name !== 'string' || !name.trim()) {
      throw new ValidationError('Floor name is required.');
    }

    this.id = id.trim();
    this.name = name.trim();
    this.description = typeof description === 'string' ? description.trim() : '';
    this.createdAt = createdAt || new Date().toISOString();
  }

  updateDetails({ name, description }) {
    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        throw new ValidationError('Floor name cannot be empty.');
      }
      this.name = name.trim();
    }
    if (description !== undefined) {
      this.description = typeof description === 'string' ? description.trim() : '';
    }
    return this;
  }
}
