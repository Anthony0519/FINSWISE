import { NextFunction, Response } from 'express';
import { Types } from 'mongoose';
import Budget, {Category} from '../models/budget.model';
import Transaction from '../models/transaction.model';
import { AuthRequest } from '../types/request.types';
import { AppError } from '../middleware/error.middleware';
import { formatDate, getFirstDayOfMonth, getLastDayOfMonth } from '../utils/date.utils';
import Account from '../models/account.model';
import Notification from '../models/notification.model';

// Create a new monthly budget
export const createBudget = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { amount, category, notes } = req.body;
    if (!Object.values(Category).includes(category)) {
      return next(new AppError("Invalid category", 400));
    }

    // Automatically set startDate to the first of current month
    const startOfMonth = getFirstDayOfMonth(new Date());

    // get the user's balance
    const acctBalance = await Account.findOne({user: req.user?.id})
    if (!acctBalance) {
      return next(new AppError("User account not found", 404));
    }

    if (acctBalance.Balance < amount) {
      // create notification for insufficient balance
      const notification = await Notification.create({
        userId: req.user?.id,
        title: "Insufficient Balance",
        message: `You do not have enough balance to create a budget of ${amount} for ${category}. Your current balance is ${acctBalance.Balance}.`,
        type: "budget",
        isRead: false,
        scheduledFor: new Date(),
      })
      if (!notification) {
        return next(new AppError("Failed to create notification", 500));
      }
      // return error response
      return next(new AppError("Insufficient balance to create budget", 400));
    }

    const budget = await Budget.create({
      user: req.user?.id,
      amount,
      period: "monthly",
      category,
      startDate: startOfMonth,
      notes,
    });
    if (!budget) {
      return next(new AppError("Failed to create budget", 500));
    }

    // Deduct the budget amount from the user's account balance
    acctBalance.Balance -= amount;
    await acctBalance.save();

    // Create a notification for the budget creation
    const notification = await Notification.create({
      userId: req.user?.id,
      title: "Budget Created",
      message: `Your budget of ${amount} for ${category} has been created.`,
      type: "budget",
      isRead: false,
      scheduledFor: new Date(),
    });
    if (!notification) {
      return next(new AppError("Failed to create notification", 500));
    }

    res.status(201).json({ 
      success: true, 
      data: {
        ...budget.toObject(),
        startDate: formatDate(budget.startDate, 'YYYY-MM-DD HH:mm:ss DDD')
      }
    });
  } catch (err) {
    next(err);
  }
};

// Get all budgets for the current month
export const getUserBudgets = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const today = new Date();
    const start = getFirstDayOfMonth(today);
    const end = getLastDayOfMonth(today);

    const budgets = await Budget.find({
      user: req.user?._id,
      startDate: { $gte: start, $lte: end },
    }).sort({ startDate: -1 });
    if(!budgets || budgets.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No budgets found for this month"
      });
    }

    const formattedBudget = budgets.map((budget)=>({
        ...budget.toObject(),
        startDate: formatDate(budget.startDate, 'YYYY-MM-DD HH:mm:ss DDD')
    }))

    res.status(200).json({ success: true, data: formattedBudget });
  } catch (err) {
    next(err);
  }
};

// Get a single budget by ID with spent amount
export const getBudgetById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    
    if (!Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid budget ID", 400));
    }

    const budget = await Budget.findOne({ _id: id, user: req.user?._id });
    if (!budget) {
      return next(new AppError("Budget not found", 404));
    }

    const startDate = budget.startDate;
    const endDate = budget.endDate
      ? budget.endDate
      : new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0, 23, 59, 59);

    const agg = await Transaction.aggregate([
      {
        $match: {
          userId: new Types.ObjectId(req.user?._id),
          type: "expense",
          category: budget.category,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const spentAmount = agg.length ? agg[0].total : 0;
    res
      .status(200)
      .json({ 
        success: true, 
        data: { 
          ...budget.toObject(),
          startDate: formatDate(budget.startDate, 'YYYY-MM-DD HH:mm:ss DDD'),
           spentAmount 
          } 
        });
  } catch (err) {
    next(err);
  }
};

// Update a budget
export const updateBudget = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const { amount, category, notes, endDate } = req.body;

    if (!Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid budget ID", 400));
    }
    if (category && !Object.values(Category).includes(category)) {
      return next(new AppError("Invalid category", 400));
    }

    const updates: any = {};
    if (amount !== undefined) updates.amount = amount;
    if (category) updates.category = category;
    if (notes !== undefined) updates.notes = notes;
    if (endDate) updates.endDate = new Date(endDate);

    const budget = await Budget.findOneAndUpdate(
      { _id: id, user: req.user?._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!budget) {
      return next(new AppError("Budget not found", 404));
    }

    // notify the user
    await Notification.create({
      userId: req.user?._id,
      title: "Budget Updated",
      message: `Your budget for ${budget.category} has been updated.`,
      type: "budget",
      isRead: false,
      scheduledFor: new Date(),
    });

    res.status(200).json({ 
      success: true, 
      data: {
        ...budget.toObject(),
        startDate: formatDate(budget.startDate, 'YYYY-MM-DD HH:mm:ss DDD')
      }
    });
  } catch (err) {
    next(err);
  }
};

// Delete a budget
export const deleteBudget = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    if (!Types.ObjectId.isValid(id)) {
      return next(new AppError("Invalid budget ID", 400));
    }

    const existedBudget = await Budget.findOne({ _id: id, user: req.user?._id });
    if (!existedBudget) {
      return next(new AppError("Budget not found", 404));
    }

    const budget = await Budget.findOneAndDelete({
      _id: id,
      user: req.user?._id,
    });

    if (!budget) {
      return next(new AppError("Budget not found", 404));
    }

    // notify the user
    await Notification.create({
      userId: req.user?._id,
      title: "Budget Deleted",
      message: `Your budget for ${existedBudget.category} has been deleted.`,
      type: "budget",
      isRead: false,
      scheduledFor: new Date(),
    });

    res
      .status(200)
      .json({ success: true, message: "Budget deleted successfully" });
  } catch (err) {
    next(err);
  }
};

// Budget summary for current month
export const getBudgetSummary = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

    const budgets = await Budget.find({
      user: req.user?._id,
      startDate: { $gte: start, $lte: end },
    });

    const data = await Promise.all(
      budgets.map(async (budget) => {
        const agg = await Transaction.aggregate([
          {
            $match: {
              userId: new Types.ObjectId(req.user?._id),
              type: "expense",
              category: budget.category,
              date: { $gte: start, $lte: end },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);

        const spent = agg.length ? agg[0].total : 0;
        return {
          _id: budget._id,
          category: budget.category,
          amount: budget.amount,
          spent,
          remaining: budget.amount - spent,
        };
      })
    );

    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};
