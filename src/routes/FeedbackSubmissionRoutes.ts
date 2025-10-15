import { Router } from 'express';
import { createFeedback, fetchFeedback, fetchAllFeedback, updateFeedbackNormalization, fetchFeedbackRoles, releaseEmpoyeeFeedback } from '../controllers/FeedbackSubmissionController';

const router = Router();

router.post('/api/feedback/submit', createFeedback);
// router.get('/api/employees/feedbacks/:month/:year', fetchFeedback);
router.get('/api/employees/feedbacks/:cycle_id', fetchAllFeedback)
// get feedback by status
router.get('/api/employees/feedbacks/:cycle_id/:status', fetchAllFeedback)
// get feedback by status and Manager Id
router.get('/api/employees/feedbacks/:cycle_id/:status/:manager_uid', fetchAllFeedback)
// update the normalized feedback
router.put('/api/employees/feedbacks-normalization/:feedback_id', updateFeedbackNormalization)
// fetch all the roles with employee count for the cycle_id
router.get('/api/employee/release-roles/:cycle_id', fetchFeedbackRoles)
// release employee feedback
router.post('/api/employee/release-feedback', releaseEmpoyeeFeedback);
export default router;
