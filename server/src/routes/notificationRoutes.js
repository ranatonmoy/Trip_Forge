import { Router } from 'express';
import { auth } from '../middleware/index.js';
import * as controller from '../controllers/notificationController.js';

const router = Router();

router.get('/notifications', auth, controller.list);
router.get('/notifications/unread-count', auth, controller.unreadCount);
router.patch('/notifications/:notificationId/read', auth, controller.markRead);
router.patch('/notifications/read-all', auth, controller.markAllRead);

export default router;
