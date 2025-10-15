import { Router } from 'express';
import { createFeedbackCycle, getAllFeedbackCycles, getAllFeedbackCycleTypes, deleteFeedbackCycle, updateFeedbackCycle } from '../controllers/FeedbackCycleController';

const router = Router();

router.post('/api/feedback-cycle', createFeedbackCycle);
router.get('/api/feedback-cycles', getAllFeedbackCycles);
router.get('/api/feedback-cycle-types', getAllFeedbackCycleTypes);
router.put('/api/feedback-cycle/:id', updateFeedbackCycle);
router.delete('/api/feedback-cycle/:id', deleteFeedbackCycle);


export default router;
