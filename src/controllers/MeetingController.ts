// src/controllers/MeetingController.ts
import { Request, Response } from 'express';
import MeetingModel from '../models/MeetingModel';
import { Meeting } from '../types/Meeting';

export const createMeeting = async (req: Request, res: Response): Promise<void> => {
  const {
    user_id,
    meeting_date,
    time,
    duration,
    meeting_type_id,
    notes,
    is_rescheduled = 0,
    reason_for_reschedule,
    status = 0,
    rating,
    scheduled_by,
  } = req.body;

  try {
    const meetingData: Meeting = {
      uid:user_id,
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

    MeetingModel.createMeeting(meetingData, (err: any, result: any) => {
      if (err) {
        console.error('DB Insert Error:', err);
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        message: 'Meeting saved successfully.',
        meeting: {
          id: result.insertId,
          ...meetingData,
        },
      });
    });

  } catch (error) {
    console.error('Error creating meeting:', error);
    res.status(500).json({ error: 'Failed to create meeting.' });
  }
};

/**
 * Fetch meetings by user ID (or optionally by month/year)
 */
export const fetchMeetingsByUser = async (req: Request, res: Response): Promise<void> => {
  const { uid } = req.params;
  MeetingModel.fetchMeetingsByUser(Number(uid), (err: any, results: any) => {
    if (err) {
      console.error('DB Fetch Error:', err);
      res.status(500).json({ error: 'Failed to retrieve meetings.' });
      return;
    }
    res.json(results);
  });
};

/**
 * Fetch all meetings optionally filtered by status
 */
export const fetchAllMeetings = async (req: Request, res: Response): Promise<void> => {
  const { status } = req.query;
  MeetingModel.fetchAllMeetings(status ? Number(status) : undefined, (err: any, results: any) => {
    if (err) {
      console.error('DB Fetch Error:', err);
      res.status(500).json({ error: 'Failed to retrieve meetings.' });
      return;
    }
    res.json(results);
  });
};

/**
 * Update rescheduled meeting info
 */
export const updateMeetingReschedule = async (req: Request, res: Response): Promise<void> => {
  const {
    meeting_id,
    meeting_date,
    time,
    reason_for_reschedule,
    is_rescheduled = 1,
    notes,
  } = req.body;

  const updateData = {
    meeting_id: Number(meeting_id),
    meeting_date,
    time,
    reason_for_reschedule,
    is_rescheduled,
    notes
  };

  MeetingModel.updateMeetingReschedule(updateData, (err: any, result: any) => {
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
};

export const completeMeetings = async (req: Request, res: Response): Promise<void> => {
  const {
    meeting_id,
    meeting_date,
    time,
    discussion_points,
    action_items,
    rating,
    next_meeting_date,
  } = req.body;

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

    MeetingModel.completeMeeting(updateData, (err: any, result: any) => {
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
  } catch (error) {
    console.error('Error completing meeting:', error);
    res.status(500).json({ error: 'Unexpected error during meeting completion.' });
  }
};

