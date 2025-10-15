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
exports.completeMeetings = exports.updateMeetingReschedule = exports.fetchAllMeetings = exports.fetchMeetingsByUser = exports.createMeeting = void 0;
const MeetingModel_1 = __importDefault(require("../models/MeetingModel"));
const createMeeting = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user_id, meeting_date, time, duration, meeting_type_id, notes, is_rescheduled = 0, reason_for_reschedule, status = 0, rating, scheduled_by, } = req.body;
    try {
        const meetingData = {
            uid: user_id,
            meeting_date,
            time,
            duration,
            meeting_type_id,
            notes,
            is_rescheduled,
            reason_for_reschedule,
            status,
            rating,
            scheduled_by,
        };
        MeetingModel_1.default.createMeeting(meetingData, (err, result) => {
            if (err) {
                console.error('DB Insert Error:', err);
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({
                message: 'Meeting saved successfully.',
                meeting: Object.assign({ id: result.insertId }, meetingData),
            });
        });
    }
    catch (error) {
        console.error('Error creating meeting:', error);
        res.status(500).json({ error: 'Failed to create meeting.' });
    }
});
exports.createMeeting = createMeeting;
/**
 * Fetch meetings by user ID (or optionally by month/year)
 */
const fetchMeetingsByUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { uid } = req.params;
    MeetingModel_1.default.fetchMeetingsByUser(Number(uid), (err, results) => {
        if (err) {
            console.error('DB Fetch Error:', err);
            res.status(500).json({ error: 'Failed to retrieve meetings.' });
            return;
        }
        res.json(results);
    });
});
exports.fetchMeetingsByUser = fetchMeetingsByUser;
/**
 * Fetch all meetings optionally filtered by status
 */
const fetchAllMeetings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { status } = req.query;
    MeetingModel_1.default.fetchAllMeetings(status ? Number(status) : undefined, (err, results) => {
        if (err) {
            console.error('DB Fetch Error:', err);
            res.status(500).json({ error: 'Failed to retrieve meetings.' });
            return;
        }
        res.json(results);
    });
});
exports.fetchAllMeetings = fetchAllMeetings;
/**
 * Update rescheduled meeting info
 */
const updateMeetingReschedule = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { meeting_id, meeting_date, time, reason_for_reschedule, is_rescheduled = 1, notes, } = req.body;
    const updateData = {
        meeting_id: Number(meeting_id),
        meeting_date,
        time,
        reason_for_reschedule,
        is_rescheduled,
        notes
    };
    MeetingModel_1.default.updateMeetingReschedule(updateData, (err, result) => {
        if (err) {
            console.error('DB Update Error:', err);
            res.status(500).json({ error: 'Failed to update meeting.' });
            return;
        }
        res.json({
            message: 'Meeting rescheduled successfully.',
            updated: result,
        });
    });
});
exports.updateMeetingReschedule = updateMeetingReschedule;
const completeMeetings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { meeting_id, meeting_date, time, discussion_points, action_items, rating, next_meeting_date, } = req.body;
    try {
        const updateData = {
            meeting_id: Number(meeting_id),
            meeting_date,
            time,
            discussion_points,
            action_items,
            rating,
            next_meeting_date,
        };
        MeetingModel_1.default.completeMeeting(updateData, (err, result) => {
            if (err) {
                console.error('DB Update Error:', err);
                res.status(500).json({ error: 'Failed to complete the meeting.' });
                return;
            }
            res.status(200).json({
                message: 'Meeting completed successfully.',
                updated: result,
            });
        });
    }
    catch (error) {
        console.error('Error completing meeting:', error);
        res.status(500).json({ error: 'Unexpected error during meeting completion.' });
    }
});
exports.completeMeetings = completeMeetings;
