import { Request } from 'express';

/**
 * Extension of Express Request interface to include user property
 */
export interface AuthRequest extends Request {
  files?: {
    [fieldname: string]: Express.Multer.File[];
  } | Express.Multer.File[];
}

/**
 * Interface for pagination query parameters
 */
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

/**
 * Interface for transaction filter query parameters
 */
export interface TransactionFilterQuery extends PaginationQuery {
  startDate?: string;
  endDate?: string;
  type?: 'income' | 'expense';
  category?: string;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
}

/**
 * Interface for budget filter query parameters
 */
export interface BudgetFilterQuery extends PaginationQuery {
  month?: number;
  year?: number;
  category?: string;
}

/**
 * Interface for goal filter query parameters
 */
export interface GoalFilterQuery extends PaginationQuery {
  status?: 'active' | 'completed' | 'abandoned';
  priority?: 'high' | 'medium' | 'low';
}