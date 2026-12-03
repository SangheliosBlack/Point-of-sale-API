import BusinessSetting from '../models/businessSetting.js';
import catchAsync from '../utils/catchAsync.js';

const BusinessSettingsController = {
  getLoyalty: catchAsync(async (_req, res) => {
    const setting = await BusinessSetting.findOneAndUpdate(
      { key: 'default' },
      { $setOnInsert: { loyaltyPointsPerCurrencyUnit: 0.1 } },
      { upsert: true, new: true },
    );
    return res.sendResponse('Loyalty settings', 200, setting);
  }),

  updateLoyalty: catchAsync(async (req, res) => {
    const rate = Number(req.body.loyaltyPointsPerCurrencyUnit);
    if (!Number.isFinite(rate) || rate < 0) {
      return res.sendResponse(
        'loyaltyPointsPerCurrencyUnit must be a non-negative number',
        400,
      );
    }

    const setting = await BusinessSetting.findOneAndUpdate(
      { key: 'default' },
      { loyaltyPointsPerCurrencyUnit: rate },
      { upsert: true, new: true, runValidators: true },
    );
    return res.sendResponse('Loyalty settings updated', 200, setting);
  }),
};

export default BusinessSettingsController;
