import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/discussionController.js';

const router = Router();
router.use(auth);

const discussionSchema = z.object({
  content: z.string().trim().min(1),
});

router.get('/trips/:tripId/discussion', tripMember, controller.list);
router.post('/trips/:tripId/discussion', tripMember, validate(discussionSchema), controller.createPost);
router.post(
  '/trips/:tripId/discussion/:postId/replies',
  tripMember,
  validate(discussionSchema),
  controller.createReply
);

export default router;
