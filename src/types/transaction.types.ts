import { Document, Types } from 'mongoose';

/**
 * Interface for transaction data transfer object
 */
export interface TransactionDTO {
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description?: string;
  date: Date;
  paymentMethod?: string;
  receiptImage?: string;
  tags?: string[];
  recurringId?: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}

/**
 * Interface for transaction document extending Mongoose Document
 */
export interface TransactionDocument extends TransactionDTO, Document {
  user: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Interface for transaction summary by category
 */
export interface TransactionCategorySummary {
  category: string;
  totalAmount: number;
  count: number;
  percentage: number;
}

/**
 * Interface for transaction summary by time period
 */
export interface TransactionTimeSummary {
  period: string;
  income: number;
  expense: number;
  balance: number;
}

/**
 * Interface for recurring transaction
 */
export interface RecurringTransactionDTO {
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
  startDate: Date;
  endDate?: Date;
  description?: string;
  isActive: boolean;
}

/**
 * Interface for recurring transaction document
 */
export interface RecurringTransactionDocument extends RecurringTransactionDTO, Document {
  user: Types.ObjectId;
  nextOccurrence: Date;
  createdAt: Date;
  updatedAt: Date;
}