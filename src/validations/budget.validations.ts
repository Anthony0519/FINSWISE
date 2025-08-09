import Joi from 'joi';

export const budgetValidation = {
  createBudget: Joi.object({
    category: Joi.string().valid('Transport', 'Food', 'Fun & Entertainment', 'Housing', 'Utilities').required().messages({
      'any.required': 'Category is required',
      'any.only': 'category can only be one of: Transport, Food, Fun & Entertainment, Housing, Utilities'
    }),
    amount: Joi.number().positive().required().messages({
      'number.base': 'Amount must be a number',
      'number.positive': 'Amount must be positive',
      'any.required': 'Amount is required',
    }),
    period: Joi.string().valid('weekly', 'monthly', 'yearly').messages({
      'any.only': 'Period must be one of: weekly, monthly, yearly',
      'any.required': 'Period is required',
    }),
  }),

  updateBudget: Joi.object({
    category: Joi.string().valid('Transport', 'Food', 'Fun & Entertainment', 'Housing', 'Utilities').required().messages({
      'any.required': 'Category is required',
      'any.only': 'category can only be one of: Transport, Food, Fun & Entertainment, Housing, Utilities'
    }),
    amount: Joi.number().positive().messages({
      'number.base': 'Amount must be a number',
      'number.positive': 'Amount must be positive',
    }),
    period: Joi.string().valid('weekly', 'monthly', 'yearly').messages({
      'string.base': 'Period must be a string',
      'any.only': 'Period must be one of: weekly, monthly, yearly',
    }),
  }),
};