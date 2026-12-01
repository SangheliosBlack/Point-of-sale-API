import Joi from 'joi';

const profileValidator = Joi.object({
  name: Joi.string().trim().min(1).max(120),
  apellidos: Joi.string().trim().max(120).allow(''),
  phone: Joi.string().trim().pattern(/^\d{10}$/),
  email: Joi.string().trim().email().max(254),
}).min(1).unknown(false);

export default profileValidator;
