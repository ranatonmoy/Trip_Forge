import { Router } from 'express';
import { auth } from '../middleware/index.js';
import * as controller from '../controllers/templateController.js';

const router = Router();

router.get('/templates', controller.listTemplates);
router.post('/templates/:templateId/clone', auth, controller.cloneTemplate);

export default router;
