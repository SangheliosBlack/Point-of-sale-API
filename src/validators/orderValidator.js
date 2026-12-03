import Joi from 'joi';

const orderItemSchema = Joi.object({
  productId: Joi.string().required(),
  quantity: Joi.number().integer().min(1).required(),
  note: Joi.string().allow('').default(''),
});

export const orderCreateSchema = Joi.object({
  type: Joi.string().valid('DINE_IN', 'TAKEAWAY', 'DELIVERY').default('TAKEAWAY'),
  customerId: Joi.string().allow(null),
  tableId: Joi.string().allow(null, ''),
  tableSessionId: Joi.string().allow(null, ''),
  items: Joi.array().items(orderItemSchema).min(1).required(),
  discount: Joi.number().min(0).default(0),
  tax: Joi.number().min(0).default(0),
  note: Joi.string().allow('').default(''),
});

export const orderStatusSchema = Joi.object({
  status: Joi.string().valid(
    'SENT_TO_KITCHEN',
    'PREPARING',
    'READY',
    'DELIVERED',
    'CANCELLED',
  ).required(),
});

export const orderPaymentSchema = Joi.object({
  paymentMethodId: Joi.string().required(),
  amount: Joi.number().positive().required(),
});
