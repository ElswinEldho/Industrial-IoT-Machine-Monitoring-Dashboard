import mongoose from 'mongoose';

const floorSchema = new mongoose.Schema(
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
    description: {
      type: String,
      default: '',
      trim: true,
    },
    createdAt: {
      type: String,
      required: true,
    },
  },
  {
    collection: 'floors',
    timestamps: { createdAt: false, updatedAt: true },
    versionKey: false,
  }
);

export const FloorModel = mongoose.models.Floor || mongoose.model('Floor', floorSchema);
