// src/models/MeetingModel.ts
import connection from '../config/db';
import { Meeting } from '../types/Meeting';

// Define action item structure
interface ActionItem {
  item: string;
  owner: number;
  deadline: string;
}

// Define full payload structure
interface CompleteMeetingPayload {
  meeting_id: number;
  meeting_date: string;
  time: string;
  discussion_points: string[];
  action_items: ActionItem[];
  rating: number;
  next_meeting_date: string | null;
}

const MeetingModel = {
  /**
   * Create a new meeting
   */
  createMeeting: (
    meetingData: Meeting,
    callback: (err: Error | null, result?: any) => void
  ): void => {

    // Step 1: Check for existing active meeting (status = 0 : incompleted meeting)
    const checkQuery = `SELECT meeting_id FROM meetings WHERE uid = ? AND status = 0 LIMIT 1`;

    connection.query(checkQuery, [meetingData.uid], (checkErr: Error | null, existing?: any) => {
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

      connection.query(insertQuery, values, (insertErr, result) => {
        callback(insertErr, result);
      });
    });
  },


  /**
   * Fetch all meetings by a user
   */
  fetchMeetingsByUser: (uid: number, callback: (err: Error | null, result?: any) => void): void => {
    const queryStr = `SELECT * FROM meetings WHERE uid = ? ORDER BY meeting_date DESC, time DESC`;

    connection.query(queryStr, [uid], (err, result) => {
      callback(err, result);
    });
  },

  /**
   * Fetch all meetings (optionally filtered by status)
   */
  fetchAllMeetings: (status: number | undefined, callback: (err: Error | null, result?: any) => void): void => {
    let queryStr = `SELECT m.*, u.name, u.uid as user_id, mt.meeting_type_title, d.department_name, u.manager_uid, um.name as manager_name FROM users u LEFT JOIN users um on um.uid = u.manager_uid LEFT JOIN departments d on d.department_id = u.department_id LEFT JOIN meetings m on m.uid = u.uid LEFT JOIN meeting_types mt on mt.meeting_type_id = m.meeting_type_id`;
    const values: any[] = [];

    if (typeof status !== 'undefined') {
      queryStr += ` WHERE status = ?`;
      values.push(status);
    }

    queryStr += ` ORDER BY meeting_date DESC, time DESC`;

    connection.query(queryStr, values, (err, result) => {
      callback(err, result);
    });
  },

  /**
   * Update meeting for rescheduling
   */
  updateMeetingReschedule: (data: {
    meeting_id: number;
    meeting_date: string;
    time: string;
    reason_for_reschedule: string;
    is_rescheduled?: number;
    notes?: string;
  }, callback: (err: Error | null, result?: any) => void): void => {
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
      data.is_rescheduled ?? 1,
      data.notes,
      data.meeting_id,
    ];

    connection.query(updateQuery, values, (err, result) => {
      callback(err, result);
    });
  },


  /**
   * Perform complete meeting action and add
   * discussion points and action items
   * @param data
   * @param callback
   */
  completeMeeting: (data: CompleteMeetingPayload, callback: (err: Error | null, result?: any) => void): void => {

    connection.beginTransaction((transErr) => {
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

      connection.query(updateMeetingQuery, meetingValues, (updateErr, updateResult) => {
        if (updateErr) {
          return connection.rollback(() => callback(updateErr));
        }

        // 2. Insert discussion points
        const discussionPoints = data.discussion_points.filter((dp: string) => dp.trim() !== '');

        const insertDiscussionPoints = (next: () => void) => {
          if (discussionPoints.length === 0) return next();

          const discussionValues = discussionPoints.map((point: string) => [
            data.meeting_id,
            point,
          ]);

          const insertQuery = `
            INSERT INTO meeting_discussion_points (meeting_id, discussion_title)
            VALUES ?
          `;

          connection.query(insertQuery, [discussionValues], (dpErr) => {
            if (dpErr) return connection.rollback(() => callback(dpErr));
            next();
          });
        };

        // 3. Insert action items
        const filteredActionItems = data.action_items.filter(
          (ai: ActionItem) => ai.item.trim() !== ''
        );

        const insertActionItems = (next: () => void) => {
          if (filteredActionItems.length === 0) return next();

          const actionValues = filteredActionItems.map((ai: ActionItem) => [
            data.meeting_id,
            ai.item,
            ai.owner,
            ai.deadline,
          ]);

          const insertQuery = `
            INSERT INTO meeting_action_items (meeting_id, action_title, owner_uid, action_date)
            VALUES ?
          `;

          connection.query(insertQuery, [actionValues], (aiErr) => {
            if (aiErr) return connection.rollback(() => callback(aiErr));
            next();
          });
        };

        // 4. Commit transaction
        const commitTransaction = () => {
          connection.commit((commitErr) => {
            if (commitErr) {
              return connection.rollback(() => callback(commitErr));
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

export default MeetingModel;
