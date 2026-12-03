import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
    },
    dom_1: {
      type: String,
      trim: true,
    },
    dom_2: {
      type: String,
      trim: true,
    },
    rfc: {
      type: String,
      trim: true,
    },
    contacto: {
      type: String,
      trim: true,
    },
    numero: {
      type: String,
      trim: true,
    },
    correo: {
      type: String,
      trim: true,
      lowercase: true,
    },
    customerCode: {
      type: String,
      match: /^\d{4}$/,
      unique: true,
      index: true,
    },
    loyaltyPoints: {
      type: Number,
      min: 0,
      default: 0,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

clientSchema.methods.toJSON = function toJSON() {
  const { __v, _id, ...object } = this.toObject();
  object.id = _id;
  return object;
};

const Client = mongoose.model('clientes', clientSchema);

export default Client;
