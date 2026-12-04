import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import { MAX_MONEY_BDT, isValidIsoDate } from '../utils/dates.js';
import * as controller from '../controllers/expenseController.js';

const router = Router();

const expenseSchema = z.object({
  title: z.string().trim().min(1).max(255),
  amount: z.coerce.number().min(0.01).max(MAX_MONEY_BDT),
  payerId: z.string().min(1).max(100),
  participantIds: z.array(z.string().min(1).max(100)).min(1),
  date: z
    .string()
    .refine(isValidIsoDate, { message: 'Date must be a valid YYYY-MM-DD calendar date.' })
    .optional(),
});

router.get('/trips/:tripId/expenses', auth, tripMember, controller.list);
router.post('/trips/:tripId/expenses', auth, tripMember, validate(expenseSchema), controller.create);
router.patch(
  '/trips/:tripId/expenses/:expenseId',
  auth,
  tripMember,
  validate(expenseSchema.partial()),
  controller.update
);
router.delete('/trips/:tripId/expenses/:expenseId', auth, tripMember, controller.remove);

export default router;
