import { Router } from 'express';
import { z } from 'zod';
import { auth, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/discussionController.js';

const router = Router();

const discussionSchema = z.object({
  content: z.string().trim().min(1).max(5000),
});

router.get('/trips/:tripId/discussion', auth, tripMember, controller.list);
router.post('/trips/:tripId/discussion', auth, tripMember, validate(discussionSchema), controller.createPost);
router.post(
  '/trips/:tripId/discussion/:postId/replies',
  auth,
  tripMember,
  validate(discussionSchema),
  controller.createReply
);

export default router;
