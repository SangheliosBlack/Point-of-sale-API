import Joi from 'joi';

export const categoryCreateSchema = Joi.object({
  name: Joi.string().trim().required(),
  description: Joi.string().trim().allow(''),
  imageUrl: Joi.string().trim().uri().allow(''),
  active: Joi.boolean(),
});

export const categoryUpdateSchema = categoryCreateSchema.fork(['name'], (schema) => schema.optional()).min(1);
