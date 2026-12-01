import mongoose from 'mongoose';

const RefreshTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    familyId: {
      type: String,
      required: true,
      index: true
    },
    replacedByToken: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RefreshToken",
      default: null
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revoked: {
      type: Boolean,
      default: false,
    },
    device: String,
    deviceRaw: String,
    deviceType: String,
    ip: String,
  },
  { timestamps: true }
);

RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

RefreshTokenSchema.index({ userId: 1, revoked: 1 });

const RefreshToken = mongoose.model('refresh_tokens', RefreshTokenSchema);

export default RefreshToken;
