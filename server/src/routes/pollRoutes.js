import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/pollController.js';

const router = Router();
router.use(auth);

const pollSchema = z.object({
  question: z.string().trim().min(1),
  options: z.array(z.string()).min(2),
});

router.get('/trips/:tripId/polls', tripMember, controller.list);
router.post('/trips/:tripId/polls', tripMember, validate(pollSchema), controller.create);
router.post(
  '/trips/:tripId/polls/:pollId/vote',
  tripMember,
  validate(z.object({ optionId: z.string() })),
  controller.vote
);
router.patch('/trips/:tripId/polls/:pollId/close', tripMember, controller.close);

export default router;
