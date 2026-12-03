import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    zone: { type: mongoose.Schema.Types.ObjectId, ref: 'table_zones' },
    capacity: { type: Number, required: true, min: 1, default: 4 },
    shape: {
      type: String,
      enum: ['round', 'square', 'rectangle'],
      default: 'round',
    },
    position: {
      x: { type: Number, default: 40 },
      y: { type: Number, default: 40 },
      width: { type: Number, default: 90 },
      height: { type: Number, default: 90 },
      rotation: { type: Number, default: 0 },
    },
    status: {
      type: String,
      enum: ['AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING', 'DISABLED'],
      default: 'AVAILABLE',
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

tableSchema.methods.toJSON = function toJSON() {
  const { __v, _id, ...object } = this.toObject();
  object.id = _id;
  return object;
};

export default mongoose.model('tables', tableSchema);
