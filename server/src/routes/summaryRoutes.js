import { Router } from 'express';
import { auth, tripMember } from '../middleware/index.js';
import * as controller from '../controllers/summaryController.js';

const router = Router();

router.get('/trips/:tripId/updates', auth, tripMember, controller.listUpdates);
router.get('/trips/:tripId/summary', auth, tripMember, controller.getSummary);

export default router;
