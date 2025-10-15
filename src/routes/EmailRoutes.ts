import { Router } from 'express';
import { sendEmail } from '../controllers/EmailController';

const router = Router();

// Send Email
router.post('/api/send-email', sendEmail);


export default router;
