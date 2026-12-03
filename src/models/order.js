import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'products', required: true },
    name: { type: String, required: true },
    sku: String,
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
    note: { type: String, trim: true, default: '' },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    folio: { type: String, required: true, unique: true },
    type: {
      type: String,
      enum: ['DINE_IN', 'TAKEAWAY', 'DELIVERY'],
      default: 'TAKEAWAY',
    },
    status: {
      type: String,
      enum: ['PENDING', 'SENT_TO_KITCHEN', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'],
      default: 'PENDING',
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'FAILED', 'CANCELLED', 'EXPIRED', 'REFUNDED'],
      default: 'PENDING',
    },
    pointOrderId: { type: String, index: true },
    pointStatus: {
      type: String,
      enum: [
        'created',
        'at_terminal',
        'processed',
        'failed',
        'canceled',
        'expired',
        'action_required',
        'refunded',
      ],
    },
    pointStatusDetail: { type: String, trim: true },
    pointIdempotencyKey: { type: String, unique: true, sparse: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'clientes' },
    table: { type: mongoose.Schema.Types.ObjectId, ref: 'tables' },
    tableSession: { type: mongoose.Schema.Types.ObjectId, ref: 'table_sessions' },
    items: { type: [orderItemSchema], required: true, validate: (items) => items.length > 0 },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    note: { type: String, trim: true, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    paymentMethod: { type: mongoose.Schema.Types.ObjectId, ref: 'payment_methods' },
    paidAt: Date,
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    loyaltyPointsAwarded: { type: Boolean, default: false },
    loyaltyPointsReversed: { type: Boolean, default: false },
    loyaltyPointsAmount: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true },
);

orderSchema.methods.toJSON = function toJSON() {
  const { __v, _id, ...object } = this.toObject();
  object.id = _id;
  return object;
};

export default mongoose.model('orders', orderSchema);
