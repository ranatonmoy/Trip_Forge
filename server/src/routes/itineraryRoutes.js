import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import { MAX_TRIP_DAYS } from '../utils/dates.js';
import { activitySchema } from '../services/itineraryService.js';
import * as controller from '../controllers/itineraryController.js';

const router = Router();

const reorderSchema = z.union([
  z.object({
    day: z.coerce.number().int().positive().max(MAX_TRIP_DAYS).optional(),
    orderedIds: z.array(z.string().min(1).max(100)).min(1),
  }),
  z.object({
    day: z.coerce.number().int().positive().max(MAX_TRIP_DAYS),
    activityId: z.string().min(1).max(100),
    direction: z.enum(['up', 'down']),
  }),
]);

router.get('/trips/:tripId/itinerary', auth, tripMember, controller.list);
router.post('/trips/:tripId/itinerary', auth, tripMember, validate(activitySchema), controller.add);
router.patch('/trips/:tripId/itinerary/reorder', auth, tripMember, validate(reorderSchema), controller.reorder);
router.patch(
  '/trips/:tripId/itinerary/:activityId',
  auth,
  tripMember,
  validate(activitySchema.partial()),
  controller.update
);
router.delete('/trips/:tripId/itinerary/:activityId', auth, tripMember, controller.remove);

export default router;
