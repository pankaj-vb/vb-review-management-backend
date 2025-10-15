"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/models/MeetingModel.ts
const db_1 = __importDefault(require("../config/db"));
const MeetingModel = {
    /**
     * Create a new meeting
     */
    createMeeting: (meetingData, callback) => {
        // Step 1: Check for existing active meeting (status = 0 : incompleted meeting)
        const checkQuery = `SELECT meeting_id FROM meetings WHERE uid = ? AND status = 0 LIMIT 1`;
        db_1.default.query(checkQuery, [meetingData.uid], (checkErr, existing) => {
            if (checkErr) {
                console.error('Error checking existing meeting:', checkErr);
                return callback(checkErr);
            }
            if (existing && existing.length > 0) {
                // Meeting already exists with status = 1
                const error = new Error('An active meeting already exists for this user.');
                return callback(error);
            }
            // Step 2: Insert new meeting
            const insertQuery = `
      INSERT INTO meetings (
        uid,
        meeting_date,
        time,
        duration,
        meeting_type_id,
        notes,
        is_rescheduled,
        reason_for_reschedule,
        status,
        rating,
        scheduled_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
            const values = [
                meetingData.uid,
                meetingData.meeting_date,
                meetingData.time,
                meetingData.duration,
                meetingData.meeting_type_id,
                meetingData.notes,
                meetingData.is_rescheduled || 0,
                meetingData.reason_for_reschedule,
                meetingData.status || 0,
                meetingData.rating,
                meetingData.scheduled_by
            ];
            db_1.default.query(insertQuery, values, (insertErr, result) => {
                callback(insertErr, result);
            });
        });
    },
    /**
     * Fetch all meetings by a user
     */
    fetchMeetingsByUser: (uid, callback) => {
        const queryStr = `SELECT * FROM meetings WHERE uid = ? ORDER BY meeting_date DESC, time DESC`;
        db_1.default.query(queryStr, [uid], (err, result) => {
            callback(err, result);
        });
    },
    /**
     * Fetch all meetings (optionally filtered by status)
     */
    fetchAllMeetings: (status, callback) => {
        let queryStr = `SELECT m.*, u.name, u.uid as user_id, mt.meeting_type_title, d.department_name, u.manager_uid, um.name as manager_name FROM users u LEFT JOIN users um on um.uid = u.manager_uid LEFT JOIN departments d on d.department_id = u.department_id LEFT JOIN meetings m on m.uid = u.uid LEFT JOIN meeting_types mt on mt.meeting_type_id = m.meeting_type_id`;
        const values = [];
        if (typeof status !== 'undefined') {
            queryStr += ` WHERE status = ?`;
            values.push(status);
        }
        queryStr += ` ORDER BY meeting_date DESC, time DESC`;
        db_1.default.query(queryStr, values, (err, result) => {
            callback(err, result);
        });
    },
    /**
     * Update meeting for rescheduling
     */
    updateMeetingReschedule: (data, callback) => {
        var _a;
        const updateQuery = `
      UPDATE meetings
      SET
        meeting_date = ?,
        time = ?,
        reason_for_reschedule = ?,
        is_rescheduled = ?,
        notes = ?
      WHERE meeting_id = ?
    `;
        const values = [
            data.meeting_date,
            data.time,
            data.reason_for_reschedule,
            (_a = data.is_rescheduled) !== null && _a !== void 0 ? _a : 1,
            data.notes,
            data.meeting_id,
        ];
        db_1.default.query(updateQuery, values, (err, result) => {
            callback(err, result);
        });
    },
    /**
     * Perform complete meeting action and add
     * discussion points and action items
     * @param data
     * @param callback
     */
    completeMeeting: (data, callback) => {
        db_1.default.beginTransaction((transErr) => {
            if (transErr) {
                return callback(transErr);
            }
            // 1. Update meeting with new values
            const updateMeetingQuery = `
        UPDATE meetings
        SET
          rating = ?,
          status = 1
        WHERE meeting_id = ?
      `;
            const meetingValues = [
                data.rating,
                data.meeting_id,
            ];
            db_1.default.query(updateMeetingQuery, meetingValues, (updateErr, updateResult) => {
                if (updateErr) {
                    return db_1.default.rollback(() => callback(updateErr));
                }
                // 2. Insert discussion points
                const discussionPoints = data.discussion_points.filter((dp) => dp.trim() !== '');
                const insertDiscussionPoints = (next) => {
                    if (discussionPoints.length === 0)
                        return next();
                    const discussionValues = discussionPoints.map((point) => [
                        data.meeting_id,
                        point,
                    ]);
                    const insertQuery = `
            INSERT INTO meeting_discussion_points (meeting_id, discussion_title)
            VALUES ?
          `;
                    db_1.default.query(insertQuery, [discussionValues], (dpErr) => {
                        if (dpErr)
                            return db_1.default.rollback(() => callback(dpErr));
                        next();
                    });
                };
                // 3. Insert action items
                const filteredActionItems = data.action_items.filter((ai) => ai.item.trim() !== '');
                const insertActionItems = (next) => {
                    if (filteredActionItems.length === 0)
                        return next();
                    const actionValues = filteredActionItems.map((ai) => [
                        data.meeting_id,
                        ai.item,
                        ai.owner,
                        ai.deadline,
                    ]);
                    const insertQuery = `
            INSERT INTO meeting_action_items (meeting_id, action_title, owner_uid, action_date)
            VALUES ?
          `;
                    db_1.default.query(insertQuery, [actionValues], (aiErr) => {
                        if (aiErr)
                            return db_1.default.rollback(() => callback(aiErr));
                        next();
                    });
                };
                // 4. Commit transaction
                const commitTransaction = () => {
                    db_1.default.commit((commitErr) => {
                        if (commitErr) {
                            return db_1.default.rollback(() => callback(commitErr));
                        }
                        callback(null, {
                            message: 'Meeting completed and all records saved successfully.',
                        });
                    });
                };
                // Execute steps in order
                insertDiscussionPoints(() => {
                    insertActionItems(() => {
                        commitTransaction();
                    });
                });
            });
        });
    },
};
exports.default = MeetingModel;
