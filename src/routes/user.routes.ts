import express from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  verifyEmail,
  createPin,
  changePin,
} from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validator.middleware';
import { registerSchema } from '../validations/auth.validation';

const router = express.Router();

// Public routes
router.post('/register', validate(registerSchema), register);
router.post('/login', login);
router.get('/email/verify/:token', verifyEmail);

// Protected routes
router.get('/profile', authenticate, getProfile);
router.put('/profile/update', authenticate, updateProfile);
router.put('/change-password', authenticate, changePassword);
router.post('/create-pin', authenticate, createPin);
router.put('/change-pin', authenticate, changePin);

export default router;