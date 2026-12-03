import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

categorySchema.methods.toJSON = function toJSON() {
  const { __v, _id, ...object } = this.toObject();
  object.id = _id;
  return object;
};

export default mongoose.model('categories', categorySchema);
