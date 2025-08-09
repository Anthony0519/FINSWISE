import express from 'express';
import userRoutes from './user.routes';
import transactionRoutes from './transaction.routes';
import budgetRoutes from './budget.routes';
import goalRoutes from './goal.routes';
import notificationRoutes from './notification.routes';
import AccountRoutes from './account.routes';

const router = express.Router();

// API health check
router.get('/finwise', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'API is running' });
});

// API routes
router.use('/users', userRoutes);
router.use('/users/account', AccountRoutes);
router.use('/transactions', transactionRoutes);
router.use('/budgets', budgetRoutes);
router.use('/goals', goalRoutes);
router.use('/notifications', notificationRoutes);

export default router;