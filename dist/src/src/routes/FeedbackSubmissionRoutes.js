"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const FeedbackSubmissionController_1 = require("../controllers/FeedbackSubmissionController");
const router = (0, express_1.Router)();
router.post('/api/feedback/submit', FeedbackSubmissionController_1.createFeedback);
// router.get('/api/employees/feedbacks/:month/:year', fetchFeedback);
router.get('/api/employees/feedbacks/:cycle_id', FeedbackSubmissionController_1.fetchAllFeedback);
// get feedback by status
router.get('/api/employees/feedbacks/:cycle_id/:status', FeedbackSubmissionController_1.fetchAllFeedback);
// get feedback by status and Manager Id
router.get('/api/employees/feedbacks/:cycle_id/:status/:manager_uid', FeedbackSubmissionController_1.fetchAllFeedback);
// update the normalized feedback
router.put('/api/employees/feedbacks-normalization/:feedback_id', FeedbackSubmissionController_1.updateFeedbackNormalization);
// fetch all the roles with employee count for the cycle_id
router.get('/api/employee/release-roles/:cycle_id', FeedbackSubmissionController_1.fetchFeedbackRoles);
// release employee feedback
router.post('/api/employee/release-feedback', FeedbackSubmissionController_1.releaseEmpoyeeFeedback);
exports.default = router;
