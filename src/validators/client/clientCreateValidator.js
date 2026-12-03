import Joi from 'joi';

const clientCreateSchema = Joi.object({
  nombre: Joi.string().trim().required(),
  dom_1: Joi.string().trim(),
  dom_2: Joi.string().trim(),
  rfc: Joi.string().trim(),
  contacto: Joi.string().trim(),
  numero: Joi.string().trim(),
  correo: Joi.string().email().trim(),
});

export default clientCreateSchema;
