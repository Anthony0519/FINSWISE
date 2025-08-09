import express from 'express';
import { validate } from '../middleware/validator.middleware';
import * as budgetController from '../controllers/budget.controller';
import { authenticate } from '../middleware/auth.middleware';
import { budgetValidation } from '../validations/budget.validations';

const router = express.Router();


router.post(
  '/create',
  authenticate,
  validate(budgetValidation.createBudget),
  budgetController.createBudget
);

router.get('/', authenticate, budgetController.getUserBudgets);

router.get('/by-id/:id', authenticate, budgetController.getBudgetById);

router.put(
  '/:id/update',
  authenticate,
  validate(budgetValidation.updateBudget),
  budgetController.updateBudget
);

router.delete('/:id/delete', authenticate, budgetController.deleteBudget);

router.get('/summary', authenticate, budgetController.getBudgetSummary);

export default router;