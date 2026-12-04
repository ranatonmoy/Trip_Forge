import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/pollController.js';

const router = Router();

const pollSchema = z.object({
  question: z.string().trim().min(1).max(255),
  options: z.array(z.string().max(255)).min(2).max(20),
});

router.get('/trips/:tripId/polls', auth, tripMember, controller.list);
router.post('/trips/:tripId/polls', auth, tripMember, validate(pollSchema), controller.create);
router.post(
  '/trips/:tripId/polls/:pollId/vote',
  auth,
  tripMember,
  validate(z.object({ optionId: z.string().min(1).max(100) })),
  controller.vote
);
router.patch('/trips/:tripId/polls/:pollId/close', auth, tripMember, controller.close);

export default router;
