import mongoose from 'mongoose';

const apiKeySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    apiKey: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    name: {
      type: String,
      default: 'Default',
      trim: true
    },

    active: {
      type: Boolean,
      default: true
    },

    permissions: [
      {
        type: String
        // ej: 'export_unidades', 'export_fletes'
      }
    ],
    expiresAt: {
      type: Date,
      default: null
    },
    lastUsedAt: {
      type: Date
    },
    usageCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true 
  }
);

export default mongoose.model('ApiKey', apiKeySchema);