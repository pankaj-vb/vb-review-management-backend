import { Router } from 'express';
import { createEmailTemplate, getAllEmailTemplates, updateEmailTemplate, deleteEmailTemplate } from '../controllers/FeedbackEmailTempController';

const router = Router();

router.post('/api/email-template', createEmailTemplate);
router.get('/api/email-templates', getAllEmailTemplates);
router.put('/api/email-template/:id', updateEmailTemplate);
router.delete('/api/email-template/:id', deleteEmailTemplate);

export default router;
