import Joi from 'joi';

export const cashRegisterOpenSchema = Joi.object({
  openingAmount: Joi.number().min(0).required(),
});

export const cashMovementSchema = Joi.object({
  type: Joi.string().valid('cash_in', 'cash_out').required(),
  amount: Joi.number().positive().required(),
  reason: Joi.string().trim().required(),
});

export const cashRegisterCloseSchema = Joi.object({
  closingAmount: Joi.number().min(0).required(),
});
