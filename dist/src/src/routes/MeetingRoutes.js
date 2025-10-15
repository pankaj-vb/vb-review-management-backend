"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const MeetingController_1 = require("../controllers/MeetingController");
const router = (0, express_1.Router)();
router.post('/api/employees/meeting', MeetingController_1.createMeeting);
// reschedule meeting
router.put('/api/employees/meeting', MeetingController_1.updateMeetingReschedule);
// fetch all meetings
router.get('/api/employees/meetings', MeetingController_1.fetchAllMeetings);
// complete meeting action
router.post('/api/employees/meeting/complete', MeetingController_1.completeMeetings);
exports.default = router;
