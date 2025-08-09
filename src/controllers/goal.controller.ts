import { NextFunction, Response } from 'express';
import { Types } from 'mongoose';
import Goal from '../models/goal.model';
import { AuthRequest } from '../types/request.types';
import { AppError } from '../middleware/error.middleware';
import User from '../models/user.model';
import { getLastDayOfYear, formatDate } from '../utils/date.utils';
import { formatCurrency } from '../utils/format.utils';
import Account from '../models/account.model';
import Notification from '../models/notification.model';
import Transaction from '../models/transaction.model';

// Get all goals for a user
export const getGoals = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status, page = 1, limit = 10, sort, order = 'asc' } = req.query;

    // Build query
    const query: any = { userId: req.user?.id, status: status };

    if (status === undefined) {
      query.status = 'active';
    }

    // Convert to number
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    // Build sort object (optional support)
    const sortField = typeof sort === 'string' ? sort : null;
    const sortOrder: 1 | -1 = order === 'desc' ? -1 : 1;

    let sortBy: Record<string, 1 | -1> = { deadline: 1, name: 1 };

    if (sortField) {
      sortBy = { [sortField]: sortOrder };
    }

    const goals = await Goal.find(query).sort(sortBy).skip(skip).limit(limitNumber);
    if(!goals || goals.length === 0){
      return next(new AppError('No goals created', 400))
    }

    // Calculate virtual fields
    const goalsWithProgress = goals.map(goal => {
      const goalObj = goal.toObject();
      const progressPercentage = goal.targetAmount > 0
        ? Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100)
        : 0;
      
      const now = new Date();
      const deadline = new Date(goal.deadline);
      const daysRemaining = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      return {
        ...goalObj,
        startDate: formatDate(goal.startDate, 'YYYY-MM-DD HH:mm:ss'),
        deadline: formatDate(goal.deadline, 'YYYY-MM-DD HH:mm:ss'),
        progressPercentage,
        daysRemaining: daysRemaining > 0 ? daysRemaining : 0
      };
    });

    const totalGoals = await Goal.countDocuments(query)

    res.status(200).json({
      success: true,
      data: goalsWithProgress,
      totalGoals,
      limit: limitNumber,
      page: pageNumber,
      totalPages: Math.ceil(totalGoals/limitNumber)
    });
  } catch (error) {
    console.error('Get goals error:', error);
    next(error)
  }
};

// Get goal by ID
export const getGoalById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid goal ID', 400));
    };

    const goal = await Goal.findOne({
      _id: id,
      userId: req.user?.id
    });

    if (!goal) {
      return next(new AppError('Goal not found', 404));
    }

    // Calculate progress percentage
    const progressPercentage = goal.targetAmount > 0
      ? Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100)
      : 0;

    // Calculate days remaining
    const now = new Date();
    const deadline = new Date(goal.deadline);
    const daysRemaining = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    res.status(200).json({
      success: true,
      data: {
        ...goal.toObject(),
        startDate: formatDate(goal.startDate, 'YYYY-MM-DD HH:mm:ss'),
        deadline: formatDate(goal.deadline, 'YYYY-MM-DD HH:mm:ss'),
        progressPercentage,
        daysRemaining: daysRemaining > 0 ? daysRemaining : 0
      }
    });
  } catch (error) {
    console.error('Get goal by ID error:', error);
    next(error)
  }
};

// Create a new goal
export const createGoal = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      name,
      targetAmount,
      MonthlytargetAmount,
      currentAmount,
      startDate,
      deadline,
      category,
      notes
    } = req.body;

    if (new Date(deadline) < new Date()) {
      return next(new AppError('Deadline must be in the future', 400));
    }

    const endOfYear = getLastDayOfYear(new Date())

    // Create goal
    const goal = new Goal({
      userId: req.user?.id,
      name,
      targetAmount,
      MonthlytargetAmount,
      currentAmount: currentAmount || 0,
      startDate,
      deadline: deadline? formatDate(new Date(deadline), 'YYYY-MM-DD HH:mm:ss') : endOfYear,
      category,
      notes,
      isCompleted: (currentAmount || 0) >= targetAmount
    });

    await goal.save();

    // Calculate progress percentage
    const progressPercentage = goal.targetAmount > 0
      ? Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100)
      : 0;
    
    // create notification for created goal
    const notification = await Notification.create({
      userId: req.user?.id,
      title: 'Goal Created',
      message: `Your "${name}" goal has been created successfully.`,
      type: 'goal',
      isRead: false,
      scheduledFor: new Date()
    });
    if (!notification) {
      return next(new AppError('Failed to create notification', 500));
    };

    res.status(201).json({
      success: true,
      data: {
        ...goal.toObject(),
        progressPercentage
      }
    });
  } catch (error) {
    console.error('Create goal error:', error);
    next(error)
  }
};

export const getGoalsSummary = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    
    const [goals, totalTarget, targetSaved] = await Promise.all([
      Goal.find({userId: req.user?.id}),
      formatCurrency(await Goal.getTotalTargetAmount(req.user?.id)),
      formatCurrency(await Goal.getTotalTargetSaved(req.user?.id)),
    ]);

    if(!goals || goals.length === 0){
      return next(new AppError('No goals created yet', 400))
    }

    res.status(200).json({
      success: true,
      data: {
        goals,
        totalTarget,
        totalSave: targetSaved
      }
    })
  } catch (error) {
    console.error('Goal summary error:', error);
    next(error)
  }
}

export const withdrawGoal = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {

    const goalId = req.params.id
    const userId = req.user?.id
    const {transferPin} = req.body

    if (typeof transferPin !== 'number' || !transferPin || isNaN(Number(transferPin))) {
       return next(new AppError('PIN cnnot be empty and must be a number', 400))
    }

    if (!Types.ObjectId.isValid(goalId)) {
      return next(new AppError('Invalid goal ID', 400));
    }

    const goal = await Goal.findOne({
      _id: goalId,
      userId: userId
    });
    if(!goal){
      return next(new AppError('Goal not found', 404))
    }
    if(goal.currentAmount <= 0){
      return next(new AppError('Insufficient goal amount', 400))
    }
    if(goal.status === 'terminated'){
      // create warning notification
      const notification = await Notification.create({
        userId: userId,
        title: 'Goal Withdrawal Warning',
        message: `You cannot withdraw from the "${goal.name}" goal because it has already been terminated. Any further trial will amount to account suspencion for fraudlent attempt`,
        type: 'goal',
        isRead: false,
        scheduledFor: new Date()
      });
      return next(new AppError('Goal already terminated', 400))
    }

    const user = await User.findById(userId).select('+transferPin')

    if(transferPin !== user?.transferPin){
      return next(new AppError('Incorrect Pin', 400))
    }

    await Account.updateOne(
      {
        _id: user.account
      },
      {
        $inc: {
          Balance: goal.currentAmount
        }
      }
    )

    if(goal.currentAmount < goal.targetAmount){
      goal.status = 'terminated'
      await goal.save()
    }
    else {
      goal.isCompleted = true
      goal.status = 'completed'
      await goal.save()
    }
    
    // create notification for goal withdrawal
    const notification = await Notification.create({
      userId: userId,
      title: 'Goal Withdrawal',
      message: `You have successfully withdrawn ${formatCurrency(goal.currentAmount)} from your "${goal.name}" goal.`,
      type: 'goal',
      isRead: false,
      scheduledFor: new Date()
    });
    if (!notification) {
      return next(new AppError('Failed to create notification', 500));
    }

    await Transaction.create({
      user: userId,
      amount: goal.currentAmount,
      type: 'income',
      description: `Withdrawn from goal "${goal.name}"`,
      date: new Date(),
      paymentMethod: 'goal_withdrawal',
      status: 'completed',
      notes: `Withdrawn from goal "${goal.name}"`,
      tags: ['goal', 'withdrawal']
    })

    // return success message
    res.status(200).json({
      success: true,
      messaqge: `successfully withdrew ${formatCurrency(goal.currentAmount)} to your balance`
    })
    
  } catch (error) {
    console.error('goal withdrawal error: ', error);
    next(error)
  }
}