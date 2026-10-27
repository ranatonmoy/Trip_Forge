import { Router } from 'express';
import { auth } from '../middleware/index.js';
import * as controller from '../controllers/notificationController.js';

const router = Router();
router.use(auth);

router.get('/notifications', controller.list);
router.get('/notifications/unread-count', controller.unreadCount);
router.patch('/notifications/:notificationId/read', controller.markRead);
router.patch('/notifications/read-all', controller.markAllRead);

export default router;
