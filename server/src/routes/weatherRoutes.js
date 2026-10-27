import { Router } from 'express';
import { auth, tripMember } from '../middleware/index.js';
import * as controller from '../controllers/weatherController.js';

const router = Router();
router.use(auth);

router.get('/trips/:tripId/weather', tripMember, controller.getTripWeather);

export default router;
