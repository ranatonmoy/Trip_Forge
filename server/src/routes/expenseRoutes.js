import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/expenseController.js';

const router = Router();
router.use(auth);

const expenseSchema = z.object({
  title: z.string().trim().min(1),
  amount: z.coerce.number().positive(),
  payerId: z.string(),
  participantIds: z.array(z.string()).min(1),
  date: z.string().optional(),
});

router.get('/trips/:tripId/expenses', tripMember, controller.list);
router.post('/trips/:tripId/expenses', tripMember, validate(expenseSchema), controller.create);
router.patch(
  '/trips/:tripId/expenses/:expenseId',
  tripMember,
  validate(expenseSchema.partial()),
  controller.update
);
router.delete('/trips/:tripId/expenses/:expenseId', tripMember, controller.remove);

export default router;
