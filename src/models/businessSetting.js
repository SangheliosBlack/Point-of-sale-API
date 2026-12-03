import mongoose from 'mongoose';

const businessSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'default' },
    loyaltyPointsPerCurrencyUnit: { type: Number, min: 0, default: 0.1 },
  },
  { timestamps: true },
);

export default mongoose.model('business_settings', businessSettingSchema);
