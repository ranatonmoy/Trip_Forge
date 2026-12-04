import { Router } from 'express';
import { z } from 'zod';
import { auth, tripCreator, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/shareController.js';

const router = Router();

const shareSchema = z.object({
  isPublic: z.boolean().optional(),
  regenerate: z.boolean().optional(),
});

// Public, strictly read-only shared trip endpoint
router.get('/shared/:token', controller.getPublicSharedTrip);

// Authenticated Trip Creator endpoint to manage sharing
router.patch(
  '/trips/:tripId/share',
  auth,
  tripMember,
  tripCreator,
  validate(shareSchema),
  controller.updateShareSettings
);

export default router;
