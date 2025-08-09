import Joi from 'joi';

export const registerSchema = Joi.object({
  name: Joi.string().required().messages({
    'any.required': 'Name is required',
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'Invalid email format',
    'any.required': 'Email is required'
  }),
  password: Joi.string().min(8).required().messages({
    'string.min': 'Password must be at least 8 characters',
    'any.required': 'Password is required'
  }),
});

export const transactionSchema = Joi.object({
    type: Joi.string().required().messages({
      'string.empty': 'Type is required',
      'any.required': 'Type is required'
    }),
    category: Joi.string().required().messages({
      'string.empty': 'Category is required',
      'any.required': 'Category is required'
    }),
    amount: Joi.number().required().messages({
      'number.base': 'Amount must be a number',
      'any.required': 'Amount is required'
    }),
    date: Joi.date().iso().required().messages({
      'date.base': 'Date must be a valid date',
      'date.format': 'Date must be in ISO 8601 format (e.g. 2025-05-12)',
      'any.required': 'Date is required'
    }),
  });
  