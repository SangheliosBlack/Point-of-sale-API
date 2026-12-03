import mongoose from 'mongoose';

const cashMovementSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['sale', 'refund', 'cash_in', 'cash_out'], required: true },
    amount: { type: Number, required: true, min: 0 },
    reason: { type: String, trim: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    sale: { type: mongoose.Schema.Types.ObjectId, ref: 'sales' },
  },
  { timestamps: true },
);

const cashRegisterSchema = new mongoose.Schema(
  {
    openedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    closedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    openingAmount: { type: Number, required: true, min: 0 },
    closingAmount: { type: Number, min: 0 },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    openedAt: { type: Date, default: Date.now },
    closedAt: Date,
    movements: [cashMovementSchema],
  },
  { timestamps: true },
);

cashRegisterSchema.methods.toJSON = function toJSON() {
  const { __v, _id, ...object } = this.toObject();
  object.id = _id;
  return object;
};

export default mongoose.model('cash_registers', cashRegisterSchema);
