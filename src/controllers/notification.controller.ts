import { NextFunction, Response } from 'express';
import { Types } from 'mongoose';
import Notification from '../models/notification.model';
// import { AuthRequest } from '../middleware/auth.middleware';
import { AuthRequest } from '../types/request.types';
import { AppError } from '../middleware/error.middleware';

// Get all notifications for a user
export const getNotifications = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      type,
      isRead,
      page = 1,
      limit = 10
    } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const skip = (pageNum - 1) * limitNum;

    // Build query
    const query: any = { userId: req.user?.id };

    if (type) {
      query.type = type;
    }

    if (isRead !== undefined) {
      query.isRead = isRead === 'true';
    }

    // Get notifications with pagination
    const notifications = await Notification.find(query)
      .sort({ scheduledFor: -1 })
      .skip(skip)
      .limit(limitNum);

    // Get total count
    const total = await Notification.countDocuments(query);

    // Get unread count
    const unreadCount = await Notification.countDocuments({
      userId: req.user?.id,
      isRead: false
    });

    res.status(200).json({
      success: true,
      data: notifications,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        limit: limitNum
      },
      unreadCount
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    next(error)
  }
};

// Mark notification as read
export const markAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!Types.ObjectId.isValid(id)) {
      next(new AppError('Invalid notification ID', 400));
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,
        userId: req.user?.id
      },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return next(new AppError('Notification not found', 404));
    }

    res.status(200).json({
      success: true,
      data: notification
    });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    next(error)
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await Notification.updateMany(
      {
        userId: req.user?.id,
        isRead: false
      },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} notifications marked as read`
    });
  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    next(error)
  }
};

// Delete a notification
export const deleteNotification = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    if (!Types.ObjectId.isValid(id)) {
      next(new AppError('Invalid notification ID', 400));
    }

    const notification = await Notification.findOneAndDelete({
      _id: id,
      userId: req.user?.id
    });

    if (!notification) {
      return next(new AppError('Notification not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    next(error)
  }
};

// Delete all read notifications
export const deleteAllReadNotifications = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await Notification.deleteMany({
      userId: req.user?.id,
      isRead: true
    });
    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'No read notifications found to delete'
      });
    }

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} notifications deleted`
    });
  } catch (error) {
    console.error('Delete all read notifications error:', error);
    next(error)
  }
};

// Create a notification (for internal use)
export const createNotification = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {

    const { title, message, type, relatedItemId, scheduledFor} = req.body
    const notification = new Notification({
      user: req.user?.id,
      title,
      message,
      type,
      relatedItemId: relatedItemId ? new Types.ObjectId(relatedItemId) : undefined,
      scheduledFor: scheduledFor || new Date()
    });

    await notification.save();
    return notification;
  } catch (error) {
    console.error('Create notification error:', error);
    next(error);
  }
};