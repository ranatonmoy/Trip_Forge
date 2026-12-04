import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/packingController.js';

const router = Router();

const packingSchema = z.object({
  title: z.string().trim().min(1).max(255),
  assigneeId: z.string().max(100).nullable().optional().default(''),
});

router.get('/trips/:tripId/packing', auth, tripMember, controller.list);
router.post('/trips/:tripId/packing', auth, tripMember, validate(packingSchema), controller.create);
router.patch('/trips/:tripId/packing/:itemId/toggle', auth, tripMember, controller.toggle);
router.patch(
  '/trips/:tripId/packing/:itemId',
  auth,
  tripMember,
  validate(z.object({ assigneeId: z.string().max(100).nullable().optional() })),
  controller.assign
);
router.delete('/trips/:tripId/packing/:itemId', auth, tripMember, controller.remove);

export default router;
