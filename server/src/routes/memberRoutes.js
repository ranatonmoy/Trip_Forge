import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { auth, tripCreator, tripMember, validate } from '../middleware/index.js';
import * as controller from '../controllers/memberController.js';

const router = Router();

const joinLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

const inviteCodeSchema = z.object({
  inviteCode: z.string().trim().min(1).max(100),
});

router.post('/trips/join-request', auth, joinLimit, validate(inviteCodeSchema), controller.requestJoinByCode);
router.get('/users/me/join-requests', auth, controller.listMyJoinRequests);
router.delete('/users/me/join-requests/:requestId', auth, controller.cancelMyJoinRequest);

router.get('/trips/:tripId/members', auth, tripMember, controller.listMembers);
router.get('/trips/:tripId/join-requests', auth, tripMember, tripCreator, controller.listPendingJoinRequests);
router.post('/trips/:tripId/join-requests/:requestId/approve', auth, tripMember, tripCreator, controller.approveJoinRequest);
router.post('/trips/:tripId/join-requests/:requestId/reject', auth, tripMember, tripCreator, controller.rejectJoinRequest);
router.post('/trips/:tripId/invite-code', auth, tripMember, tripCreator, controller.regenerateInviteCode);
router.delete('/trips/:tripId/members/:memberId', auth, tripMember, tripCreator, controller.removeMember);
router.post('/trips/:tripId/leave', auth, tripMember, controller.leaveTrip);

export default router;
