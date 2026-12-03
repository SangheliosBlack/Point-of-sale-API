import Joi from 'joi';

const productFields = {
  name: Joi.string().trim(),
  sku: Joi.string().trim(),
  barcode: Joi.string().trim().allow(''),
  description: Joi.string().trim().allow(''),
  price: Joi.number().min(0),
  cost: Joi.number().min(0),
  stock: Joi.number().integer().min(0),
  minStock: Joi.number().integer().min(0),
  category: Joi.string().hex().length(24),
  active: Joi.boolean(),
};

export const productCreateSchema = Joi.object({
  ...productFields,
  name: productFields.name.required(),
  sku: productFields.sku.required(),
  price: productFields.price.required(),
  cost: productFields.cost.required(),
  category: productFields.category.required(),
}).unknown(false);

export const productUpdateSchema = Joi.object(productFields).min(1).unknown(false);
