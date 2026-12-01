import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const PermissionSchema = new Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    index: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  module: {
    type: String,
    required: true,
    trim: true,
  },
  active: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

const Permission = model('permissions', PermissionSchema);

export default Permission;