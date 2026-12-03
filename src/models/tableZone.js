import mongoose from 'mongoose';

const tableZoneSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

tableZoneSchema.methods.toJSON = function toJSON() {
  const { __v, _id, ...object } = this.toObject();
  object.id = _id;
  return object;
};

export default mongoose.model('table_zones', tableZoneSchema);
