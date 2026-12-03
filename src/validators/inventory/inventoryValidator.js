import Joi from 'joi';

export const stockAdjustmentSchema = Joi.object({
  product: Joi.string().hex().length(24).required(),
  quantity: Joi.number().integer().invalid(0).required(),
  type: Joi.string().valid('purchase', 'sale', 'adjustment', 'return').required(),
  reason: Joi.string().trim().allow(''),
});
