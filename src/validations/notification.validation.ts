import Joi from "joi"; 

export const createNotificationSchema = Joi.object({
    title: Joi.string().required().messages({
      'string.empty': 'Title is required',
      'any.required': 'Title is required',
    }),
    message: Joi.string().required().messages({
      'string.empty': 'Message is required',
      'any.required': 'Message is required',
    }),
    type: Joi.string().valid('info', 'warning', 'success', 'error').required().messages({
      'any.only': 'Invalid notification type',
      'any.required': 'Type is required',
    }),
    userId: Joi.string().optional().regex(/^[0-9a-fA-F]{24}$/).messages({
      'string.pattern.base': 'Invalid user ID',
    }),
    link: Joi.string().uri().optional().messages({
      'string.uri': 'Invalid URL format',
    }),
  });
  
  export const updateNotificationSettingsSchema = Joi.object({
    email: Joi.boolean().optional(),
    push: Joi.boolean().optional(),
    budgetAlerts: Joi.boolean().optional(),
    goalReminders: Joi.boolean().optional(),
    weeklyReports: Joi.boolean().optional(),
  });
  