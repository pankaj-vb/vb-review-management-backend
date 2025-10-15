import { Router } from 'express';
import { createMeeting, fetchAllMeetings, completeMeetings, updateMeetingReschedule } from '../controllers/MeetingController';

const router = Router();

router.post('/api/employees/meeting', createMeeting);
// reschedule meeting
router.put('/api/employees/meeting', updateMeetingReschedule)
// fetch all meetings
router.get('/api/employees/meetings', fetchAllMeetings);
// complete meeting action
router.post('/api/employees/meeting/complete', completeMeetings);

export default router;
