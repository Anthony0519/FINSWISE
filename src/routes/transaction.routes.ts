import express from 'express';
import {
  getTransactions,
  getTransactionById,
  createTransaction,
  deleteTransaction,
  getTransactionStats,
  exportTransactions
} from '../controllers/transaction.controller';
import { authenticate } from '../middleware/auth.middleware';
import { uploadMultipleFiles } from '../middleware/upload.middleware';
import { validate } from '../middleware/validator.middleware';
import { transactionSchema } from '../validations/auth.validation';

const router = express.Router();

// All routes are protected
router.use(authenticate);

// Transaction routes
router.get('/', getTransactions);
router.get('/stats', getTransactionStats);
router.get('/export', exportTransactions);
router.get('/:id', getTransactionById);
router.post('/', validate(transactionSchema),uploadMultipleFiles('attachments', 5), createTransaction);
router.delete('/:id/delete', deleteTransaction);

export default router;