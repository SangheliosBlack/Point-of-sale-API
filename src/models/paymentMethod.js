import mongoose from 'mongoose';

const paymentMethodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, lowercase: true, unique: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

paymentMethodSchema.methods.toJSON = function toJSON() {
  const { __v, _id, ...object } = this.toObject();
  object.id = _id;
  return object;
};

export default mongoose.model('payment_methods', paymentMethodSchema);
