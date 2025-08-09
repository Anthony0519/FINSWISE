import express from 'express';
import {
  createAccountForUser,
  createAutoDeductionPlan,
  createRecipient,
  disableAutoDeduction,
  getBanks,
  handlePaystackWebhook,
  initializeUserTransfer,
  paystackCallBack,
  resolveAccountDetails
} from '../controllers/accounts.controller';
import { authenticate } from '../middleware/auth.middleware';
import { jsonWithRawBody } from '../middleware/webhook.middleware';

const router = express.Router();

// Protected routes
router.post('/create-dva', authenticate, createAccountForUser);
router.post('/auto-deduct', authenticate, createAutoDeductionPlan);
router.patch('/deduction/:id/toggle', authenticate, disableAutoDeduction);
router.get('/all-banks', authenticate, getBanks);
router.get('/resolve-account', authenticate, resolveAccountDetails);
router.post('/recipient/create', authenticate, createRecipient);
router.post('/transfer', authenticate, initializeUserTransfer);

// paystack webhook action
router.post('/paystack/callback/:reference', authenticate, paystackCallBack);
router.post('/webhook/paystack', jsonWithRawBody, handlePaystackWebhook);

export default router;