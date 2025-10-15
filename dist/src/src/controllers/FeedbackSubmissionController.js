"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.releaseEmpoyeeFeedback = exports.mapRatingsWithLabels = exports.fetchFeedbackRoles = exports.updateFeedbackNormalization = exports.fetchAllFeedback = exports.fetchFeedback = exports.createFeedback = void 0;
const FeedbackSubmissionModel_1 = __importDefault(require("../models/FeedbackSubmissionModel"));
const EmailController_1 = require("../controllers/EmailController");
const FeedbackEmailTempModel_1 = __importDefault(require("../models/FeedbackEmailTempModel"));
const createFeedback = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user_id, cycle_id, assessment_for, projects, core_skills, innovation, team_dynamics, org_impact, aggregate, comments, status, is_normalized, normalization_reason_id, submitted_on, } = req.body;
    try {
        const feedbackData = {
            uid: user_id,
            cycle_id: cycle_id,
            assessment_for: assessment_for,
            projects: projects,
            core_skills: core_skills,
            innovation: innovation,
            team_dynamics: team_dynamics,
            org_impact: org_impact,
            aggregate: aggregate,
            comments: comments,
            status: status,
            is_normalized: is_normalized,
            normalization_reason_id: normalization_reason_id,
            submitted_on: submitted_on
        };
        FeedbackSubmissionModel_1.default.createFeedback(feedbackData, (err, result) => {
            if (err) {
                console.error('DB Insert Error:', err);
                res.status(500).json({ error: 'Failed to save Feedback info.' });
            }
            res.status(201).json({
                message: 'Feedback saved successfully.',
                file: Object.assign({ id: result.insertId }, feedbackData),
            });
        });
    }
    catch (error) {
        console.error('Error creating Feedback:', error);
        res.status(500).json({ error: 'Failed to create Feedback.' });
    }
});
exports.createFeedback = createFeedback;
/**
 * Fetch feedback
 * @param req
 * @param res
 */
const fetchFeedback = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { month, year } = req.params;
    FeedbackSubmissionModel_1.default.fetchFeedback(month, year, (err, results) => {
        if (err) {
            console.error('DB Insert Error:', err);
            res.status(500).json({ error: 'Failed to retrieve Feedback.' });
        }
        res.json(results);
    });
});
exports.fetchFeedback = fetchFeedback;
/**
 * Fetch All feedback based on the cycle_id
 * @param req
 * @param res
 */
const fetchAllFeedback = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { cycle_id } = req.params;
    const { status } = req.params || null;
    const { manager_uid } = req.params || null;
    FeedbackSubmissionModel_1.default.fetchAllFeedback(Number(cycle_id), Number(status), Number(manager_uid), (err, results) => {
        if (err) {
            console.error('DB Insert Error:', err);
            res.status(500).json({ error: 'Failed to retrieve Feedback.' });
        }
        res.json(results);
    });
});
exports.fetchAllFeedback = fetchAllFeedback;
/**
 * Update feedback based on the feedback_id
 * @param req
 * @param res
 */
const updateFeedbackNormalization = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { feedback_id } = req.params;
    const { normalization_reason_id, hr_status, user_id, normalized_score, cycle_id } = req.body;
    const normalizedData = {
        uid: user_id,
        cycle_id: cycle_id,
        hr_status: hr_status,
        is_normalized: true, // Assuming this is normalized data, so set to true
        normalization_reason_id: normalization_reason_id,
        normalized_score: normalized_score // Assuming normalized_score maps to aggregate
        // submitted_on: new Date() // Current timestamp
    };
    FeedbackSubmissionModel_1.default.updateFeedbackNormalization(normalizedData, (err, results) => {
        if (err) {
            console.error('DB Insert Error:', err);
            res.status(500).json({ error: 'Failed to update normalized Feedback.' });
        }
        res.json(results);
    });
});
exports.updateFeedbackNormalization = updateFeedbackNormalization;
// fetch all the roles with employee count for the cycle_id
const fetchFeedbackRoles = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { cycle_id } = req.params;
    FeedbackSubmissionModel_1.default.fetchFeedbackRoles(Number(cycle_id), (err, results) => {
        if (err) {
            console.error('DB Insert Error:', err);
            res.status(500).json({ error: 'Failed to retrieve Feedback.' });
        }
        res.json(results);
    });
});
exports.fetchFeedbackRoles = fetchFeedbackRoles;
/**
 * Adds new keys with '_value' suffix based on the mapping parameters.
 *
 * @param ratingsObj Object with rating keys and numeric values
 * @param mapping Array of objects with `value` and `label` keys
 * @returns New object with additional *_value keys mapped to labels
 */
const mapRatingsWithLabels = (ratingsObj, mapping) => {
    const result = Object.assign({}, ratingsObj);
    // Loop through the ratingsObj to check each key
    for (const [key, val] of Object.entries(ratingsObj)) {
        // Check if the value is numeric and exists in the mapping
        if (typeof val === 'number') {
            const mapped = mapping.find(m => m.value === val.toString());
            if (mapped) {
                // Add the new key with '_value' suffix if a match is found
                result[`${key}_value`] = mapped.label;
            }
        }
    }
    return result;
};
exports.mapRatingsWithLabels = mapRatingsWithLabels;
// release employee feedback
const releaseEmpoyeeFeedback = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { cycle_id, cycle_name, selected_department_ids } = req.body;
    const releaseData = {
        cycle_id: cycle_id,
        selected_department_ids: selected_department_ids
    };
    // Currently we'll release feedback for all employees for the selected cycle_id
    FeedbackSubmissionModel_1.default.fetchAllFeedback(Number(cycle_id), null, null, (err, FeedbackResults) => __awaiter(void 0, void 0, void 0, function* () {
        if (err) {
            console.error('DB Fetch Error:', err);
            return res.status(500).json({ error: 'Failed to retrieve Feedback.' });
        }
        const template_id = 4; // for Release Notification
        var emailTemplateContent = null;
        var emailTemplateSubject = null;
        // fetch the email template for Release Notification
        yield FeedbackEmailTempModel_1.default.getEmailTemplateById(template_id, (err, EmailTempResult) => {
            if (err) {
                console.error('DB Fetch Error:', err);
                return res.status(500).json({ error: 'Failed to retrieve email template.' });
            }
            if (!EmailTempResult) {
                return res.status(500).json({ error: 'Failed to retrieve email template.' });
            }
            // res.json(result);
            // prepare a mail subject and body
            emailTemplateContent = EmailTempResult[0].email_content;
            emailTemplateSubject = EmailTempResult[0].template_subject;
            // Rating mapping
            const ratingMap = [
                { value: "1", label: "1 - Needs Training/Poor" },
                { value: "2", label: "2 - Average" },
                { value: "3", label: "3 - Meets Expectation" },
                { value: "4", label: "4 - Exceeds Expectation" },
                { value: "5", label: "5 - Outstanding" }
            ];
            // Loop through each result and send an email
            for (const feedbackData of FeedbackResults) {
                try {
                    const feedback = (0, exports.mapRatingsWithLabels)(feedbackData, ratingMap);
                    // Prepare email data for each feedback
                    const emailData = {
                        to: feedback.email, // Assuming you have an email field in your feedback results
                        subject: emailTemplateSubject.replace("{{cycle_name}}", cycle_name),
                        html: (0, EmailController_1.replacePlaceholders)(emailTemplateContent, feedback),
                    };
                    // Await the sendEmail function to send the email for the current feedback
                    (0, EmailController_1.sendEmail)(req, res, emailData);
                }
                catch (emailError) {
                    console.error('Email Error for employee ID', feedbackData.employee_id, emailError);
                    // Continue with the next feedback even if an email fails
                    continue;
                }
            }
            // After emails are sent, release the employee feedback in the database
            FeedbackSubmissionModel_1.default.releaseEmpoyeeFeedback(releaseData, (err, results) => {
                if (err) {
                    console.error('DB Insert Error:', err);
                    return res.status(500).json({ error: 'Failed to release Feedback.' });
                }
                res.json({ success: true, message: 'Feedback released and emails sent successfully!' });
            });
        });
    }));
});
exports.releaseEmpoyeeFeedback = releaseEmpoyeeFeedback;
