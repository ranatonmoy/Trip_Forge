import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/packingController.js';

const router = Router();
router.use(auth);

const packingSchema = z.object({
  title: z.string().trim().min(1),
  assigneeId: z.string().optional().default(''),
});

router.get('/trips/:tripId/packing', tripMember, controller.list);
router.post('/trips/:tripId/packing', tripMember, validate(packingSchema), controller.create);
router.patch('/trips/:tripId/packing/:itemId/toggle', tripMember, controller.toggle);
router.patch(
  '/trips/:tripId/packing/:itemId',
  tripMember,
  validate(z.object({ assigneeId: z.string().optional() })),
  controller.assign
);
router.delete('/trips/:tripId/packing/:itemId', tripMember, controller.remove);

export default router;
