import Joi from 'joi';

const passwordChangeValidator = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).max(72).required(),
  confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required(),
}).required().unknown(false);

export default passwordChangeValidator;
