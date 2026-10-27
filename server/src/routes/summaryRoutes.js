import { Router } from 'express';
import { auth, tripMember } from '../middleware/index.js';
import * as controller from '../controllers/summaryController.js';

const router = Router();
router.use(auth);

router.get('/trips/:tripId/updates', tripMember, controller.listUpdates);
router.get('/trips/:tripId/summary', tripMember, controller.getSummary);

export default router;
