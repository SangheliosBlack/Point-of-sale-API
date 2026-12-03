import mongoose from 'mongoose';

const stockAdjustmentSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'products', required: true, index: true },
    quantity: { type: Number, required: true, validate: { validator: (value) => value !== 0 } },
    type: { type: String, enum: ['purchase', 'sale', 'adjustment', 'return'], required: true },
    reason: { type: String, trim: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
  },
  { timestamps: true },
);

stockAdjustmentSchema.methods.toJSON = function toJSON() {
  const { __v, _id, ...object } = this.toObject();
  object.id = _id;
  return object;
};

export default mongoose.model('stockAdjustments', stockAdjustmentSchema);
