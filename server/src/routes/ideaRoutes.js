import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import { MAX_MONEY_BDT } from '../utils/dates.js';
import * as controller from '../controllers/ideaController.js';

const router = Router();

const ideaSchema = z.object({
  title: z.string().trim().min(1).max(255),
  location: z.string().max(255).optional().default(''),
  estimatedCost: z.coerce.number().nonnegative().max(MAX_MONEY_BDT).optional().default(0),
  notes: z.string().max(5000).optional().default(''),
});

const voteSchema = z.object({
  value: z.union([z.literal(1), z.literal(-1)]),
});

router.get('/trips/:tripId/ideas', auth, tripMember, controller.list);
router.post('/trips/:tripId/ideas', auth, tripMember, validate(ideaSchema), controller.create);
router.post('/trips/:tripId/ideas/:ideaId/vote', auth, tripMember, validate(voteSchema), controller.vote);
router.patch(
  '/trips/:tripId/ideas/:ideaId',
  auth,
  tripMember,
  validate(z.object({ addedToItinerary: z.literal(true) })),
  controller.markAdded
);
router.patch(
  '/trips/:tripId/ideas/:ideaId/status',
  auth,
  tripMember,
  validate(z.object({ status: z.enum(['accepted', 'rejected', 'pending']) })),
  controller.updateStatus
);

export default router;
