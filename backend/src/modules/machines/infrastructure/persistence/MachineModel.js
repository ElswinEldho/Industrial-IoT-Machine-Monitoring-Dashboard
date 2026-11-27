import mongoose from 'mongoose';
import { MACHINE_STATUSES } from '../../domain/entities/Machine.js';

const machineSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    floorId: {
      type: String,
      default: null,
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: MACHINE_STATUSES,
      index: true,
    },
    temperature: {
      type: Number,
      required: true,
    },
    vibration: {
      type: Number,
      required: true,
    },
    lastUpdated: {
      type: String,
      required: true,
    },
    isAcknowledged: {
      type: Boolean,
      default: false,
    },
    acknowledgedAt: {
      type: Date,
      default: null,
    },
  },
  {
    collection: 'machines',
    timestamps: false,
    versionKey: false,
  }
);

export const MachineModel = mongoose.models.Machine || mongoose.model('Machine', machineSchema);
