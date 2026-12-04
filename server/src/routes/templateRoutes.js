import { Router } from 'express';
import { z } from 'zod';
import { auth, validate } from '../middleware/index.js';
import { isValidIsoDate } from '../utils/dates.js';
import * as controller from '../controllers/templateController.js';

const router = Router();

const cloneTemplateSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  startDate: z
    .string()
    .refine(isValidIsoDate, { message: 'Start date must be a valid YYYY-MM-DD calendar date.' })
    .optional(),
});

router.get('/templates', controller.listTemplates);
router.post(
  '/templates/:templateId/clone',
  auth,
  validate(cloneTemplateSchema),
  controller.cloneTemplate
);

export default router;
