import Joi from 'joi';

export const paymentMethodCreateSchema = Joi.object({
  name: Joi.string().trim().required(),
  code: Joi.string().trim().lowercase().required(),
});

export const paymentMethodUpdateSchema = Joi.object({
  name: Joi.string().trim(),
  code: Joi.string().trim().lowercase(),
  active: Joi.boolean(),
}).min(1);
