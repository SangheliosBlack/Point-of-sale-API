import Joi from 'joi';

const positionSchema = Joi.object({
  x: Joi.number().required(),
  y: Joi.number().required(),
  width: Joi.number().positive().required(),
  height: Joi.number().positive().required(),
  rotation: Joi.number().default(0),
});

export const zoneCreateSchema = Joi.object({
  name: Joi.string().trim().min(1).required(),
  description: Joi.string().allow('').default(''),
});

export const zoneUpdateSchema = zoneCreateSchema.fork(['name'], (field) =>
  field.optional(),
);

export const tableCreateSchema = Joi.object({
  name: Joi.string().trim().min(1).required(),
  zoneId: Joi.string().allow(null, ''),
  capacity: Joi.number().integer().min(1).required(),
  shape: Joi.string().valid('round', 'square', 'rectangle').default('round'),
  position: positionSchema.optional(),
});

export const tableUpdateSchema = tableCreateSchema.fork(
  ['name', 'capacity', 'shape', 'position'],
  (field) => field.optional(),
);
