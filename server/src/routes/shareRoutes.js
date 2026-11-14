import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/shareController.js';

const router = Router();

const shareSchema = z.object({
  isPublic: z.boolean().optional(),
  regenerate: z.boolean().optional(),
});

// Public, strictly read-only shared trip endpoint
router.get('/shared/:token', controller.getPublicSharedTrip);

// Authenticated trip member/creator endpoint to manage sharing
router.patch(
  '/trips/:tripId/share',
  auth,
  tripMember,
  validate(shareSchema),
  controller.updateShareSettings
);

export default router;
