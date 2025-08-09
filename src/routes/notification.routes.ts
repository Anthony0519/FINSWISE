import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validator.middleware';
import * as notificationController from '../controllers/notification.controller';
import { createNotificationSchema, updateNotificationSettingsSchema } from '../validations/notification.validation';

const router = Router();

router.get('/', authenticate, notificationController.getNotifications);
router.post(
  '/',
  authenticate,
  validate(createNotificationSchema),
  notificationController.createNotification
);
router.patch('/:id/read', authenticate, notificationController.markAsRead);

router.patch('/read-all', authenticate, notificationController.markAllAsRead);

router.delete('/:id/delete', authenticate, notificationController.deleteNotification);
router.delete('/delete-read', authenticate, notificationController.deleteAllReadNotifications);

export default router;