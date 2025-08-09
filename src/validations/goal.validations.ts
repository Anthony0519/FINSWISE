import Joi from 'joi';

export const getGoalsQuerySchema = Joi.object({
  status: Joi.string().valid('active', 'completed', 'terminated'),
  page: Joi.number().integer().min(1),
  limit: Joi.number().integer().min(1).max(100),
  sort: Joi.string(),
  order: Joi.string().valid('asc', 'desc'),
});

export const createGoalSchema = Joi.object({
  name: Joi.string().required().messages({
    'string.empty': 'name is required',
    'any.required': 'name is required',
  }),
  targetAmount: Joi.number().greater(0).required().messages({
    'number.base': 'Target amount must be a number',
    'number.greater': 'Target amount must be greater than 0',
    'any.required': 'Target amount is required',
  }),
  MonthlytargetAmount: Joi.number().min(0).required().messages({
    'any.required': 'monthly target amount is required',
    'number.base': 'monthly target must be a number',
    'number.min': 'monthly target cannot be negative',
  }),
  category: Joi.string().required().messages({
    'string.empty': 'Category is required',
    'any.required': 'Category is required',
  }),
  startDate: Joi.date().iso().required().messages({
    'date.format': 'Start date must be a valid ISO date (e.g., 2023-05-10)',
    'any.required': 'Start date is required',
  }),
  priority: Joi.string().valid('high', 'medium', 'low').optional(),
  notes: Joi.string().optional(),
  icon: Joi.string().optional(),
});