import { NextFunction, Response } from 'express';
import { Types } from 'mongoose';
import Transaction from '../models/transaction.model';
// import { AuthRequest } from '../middleware/auth.middleware';
import { generateExcel } from '../utils/excel.utils';
import { AuthRequest } from '../types/request.types';
import { AppError } from '../middleware/error.middleware';


// Get all transactions for a user
export const getTransactions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      type,
      sort = '-date',
      page = 1,
      limit = 10
    } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Build query
    const query: any = { user: req.user?.id };

    if (type) {
      query.type = type;
    }
    // Execute query with pagination
    const transactions = await Transaction.find(query)
      .sort(sort as string)
      .skip(skip)
      .limit(limitNum)
      .exec();

    // Get total count for pagination
    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      data: transactions,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    next(error);
  }
};

// Get transaction by ID
export const getTransactionById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid transaction ID', 400));
    }

    const transaction = await Transaction.findOne({
      _id: id,
      user: req.user?.id
    });

    if (!transaction) {
      return next(new AppError('Transaction not found', 404));
    }

    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    console.error('Get transaction by ID error:', error);
    next(error);
  }
};

// Create a new transaction
export const createTransaction = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      type,
      // category,
      amount,
      description,
      date,
      receipts
    } = req.body;

    if (type !== 'income' && type !== 'expense') {
      return next(new AppError('Type must be either "income" or "expense"', 400));
    }

    if (amount <= 0) {
      return next(new AppError('Amount must be greater than 0', 400));
    }

    // Create transaction
    const transaction = new Transaction({
      userId: req.user?.id,
      type,
      // category,
      amount,
      description,
      date: new Date(date),
      receipts
    });

    await transaction.save();

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    console.error('Create transaction error:', error);
    next(error);
  }
};

// Delete a transaction
export const deleteTransaction = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid transaction ID', 400));
    }

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      user: req.user?.id
    });

    if (!transaction) {
      return next(new AppError('Transaction not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    console.error('Delete transaction error:', error);
    next(error);
  }
};

// Get transaction statistics
export const getTransactionStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query;

    // Set default date range to current month if not provided
    const start = startDate
      ? new Date(startDate as string)
      : new Date(new Date().setDate(1)); // First day of current month

    const end = endDate
      ? new Date(endDate as string)
      : new Date(new Date().setHours(23, 59, 59, 999)); // End of today

    const stats = await Transaction.aggregate([
      {
        $match: {
          user: new Types.ObjectId(req.user?.id),
          date: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      }
    ]);

    // Prepare the response data
    const income = stats.find(item => item._id === 'income') || { total: 0, count: 0 };
    const expense = stats.find(item => item._id === 'expense') || { total: 0, count: 0 };

    // Get category breakdown
    const categoryBreakdown = await Transaction.aggregate([
      {
        $match: {
          user: new Types.ObjectId(req.user?.id),
          date: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: { type: "$type", category: "$category" },
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        period: {
          start: start.toISOString(),
          end: end.toISOString()
        },
        summary: {
          income: income.total,
          expense: expense.total,
          incomeCount: income.count,
          expenseCount: expense.count
        },
        categoryBreakdown
      }
    });
  } catch (error) {
    console.error('Get transaction stats error:', error);
    next(error);
  }
};

// Export transactions to Excel
export const exportTransactions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      type,
      category,
      startDate,
      endDate,
      minAmount,
      maxAmount,
      sort = '-date'
    } = req.query;

    // Build query
    const query: any = { user: req.user?.id };

    if (type) {
      query.type = type;
    }

    if (category) {
      query.category = category;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate as string);
      }
      if (endDate) {
        query.date.$lte = new Date(endDate as string);
      }
    }

    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) {
        query.amount.$gte = parseFloat(minAmount as string);
      }
      if (maxAmount) {
        query.amount.$lte = parseFloat(maxAmount as string);
      }
    }

    // Get transactions
    const transactions = await Transaction.find(query)
      .sort(sort as string)
      .exec();

    // Generate Excel file
    const excelBuffer = await generateExcel(transactions);

    // Set response headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.xlsx');

    // Send the file
    res.send(excelBuffer);
  } catch (error) {
    console.error('Export transactions error:', error);
    next(error);
  }
};
