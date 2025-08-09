import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validator.middleware';
import * as goalController from '../controllers/goal.controller';
import { 
  createGoalSchema, 
  getGoalsQuerySchema,
} from '../validations/goal.validations';

const router = Router();

router.get(
  '/',
  authenticate,
  validate(getGoalsQuerySchema, 'query'),
  goalController.getGoals
);

router.get('/by-id/:id', authenticate, goalController.getGoalById);

router.post(
  '/create',
  authenticate,
  validate(createGoalSchema),
  goalController.createGoal
);

router.post(
  '/withdraw/:id',
  authenticate,
  goalController.withdrawGoal
);

router.get('/summary', authenticate, goalController.getGoalsSummary);

export default router;