import Joi from 'joi';

const userCreateValidator = Joi.object({
  name: Joi.string().trim().required(),
  apellidos: Joi.string().trim().allow('').optional(),
  email: Joi.string().email().trim().required(),
  phone: Joi.string().trim().min(10).required(),
  password: Joi.string().min(8).required(),
  position: Joi.string().trim().required(),
  role: Joi.string().trim().required(),
  permissions: Joi.array().items(Joi.string().hex().length(24)).optional(),
});

export default userCreateValidator;
