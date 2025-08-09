import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';
import Joi from 'joi';

/**
 * Middleware that runs validation rules and checks for validation errors
 * @param validations Array of validation chains to execute
 */
export const validate = (schema: Joi.ObjectSchema, property: 'body' | 'query' | 'params' = 'body') => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Execute all validations
    const { error } = schema.validate(req[property], { abortEarly: false });

    // Check for validation errors
    if (!error) return next();

    // If errors exist, Send them one at a time
    const errors = error.details.map(detail => detail.message);
    for (const errorMessage of errors) {
      return next(new AppError(errorMessage, 400));
      }
    
  };
};