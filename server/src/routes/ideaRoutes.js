import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/ideaController.js';

const router = Router();
router.use(auth);

const ideaSchema = z.object({
  title: z.string().trim().min(1),
  location: z.string().optional().default(''),
  estimatedCost: z.coerce.number().nonnegative().optional().default(0),
  notes: z.string().optional().default(''),
});

const voteSchema = z.object({
  value: z.union([z.literal(1), z.literal(-1)]),
});

router.get('/trips/:tripId/ideas', tripMember, controller.list);
router.post('/trips/:tripId/ideas', tripMember, validate(ideaSchema), controller.create);
router.post('/trips/:tripId/ideas/:ideaId/vote', tripMember, validate(voteSchema), controller.vote);
router.patch(
  '/trips/:tripId/ideas/:ideaId',
  tripMember,
  validate(z.object({ addedToItinerary: z.literal(true) })),
  controller.markAdded
);
router.patch(
  '/trips/:tripId/ideas/:ideaId/status',
  tripMember,
  validate(z.object({ status: z.enum(['accepted', 'rejected', 'pending']) })),
  controller.updateStatus
);

export default router;
