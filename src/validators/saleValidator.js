import Joi from 'joi';

const saleItemSchema = Joi.object({
  productId: Joi.string().required(),
  quantity: Joi.number().integer().min(1).required(),
  discount: Joi.number().min(0).default(0),
});

export const saleCreateSchema = Joi.object({
  customerId: Joi.string(),
  items: Joi.array().items(saleItemSchema).min(1).required(),
  discount: Joi.number().min(0).default(0),
  tax: Joi.number().min(0).default(0),
  paymentMethodId: Joi.string().required(),
});

