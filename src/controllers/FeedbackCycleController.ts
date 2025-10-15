// src/controllers/FeedbackCycleController.ts
import { Request, Response } from 'express';
import FeedbackCycleModel from '../models/FeedbackCycleModel';
import { FeedbackCycle } from '../types/FeedbackCycle';

// Create Feedback Cycle
export const createFeedbackCycle = async (req: Request, res: Response): Promise<void> => {
  const {
    cycle_name,
    cycle_type_id,
    description,
    timeline_setup_launch_days,
    timeline_feedback_collection_days,
    timeline_normalization_days,
    timeline_release_days,
    timeline_start,
    timeline_end,
    is_automated,
    reminders_1,
    reminders_2,
    reminders_3,
    is_escalation,
    escalation_overdue_days,
    department_ids
  } = req.body;

  try {
    const newCycle: FeedbackCycle = {
      cycle_name,
      cycle_type_id,
      description,
      timeline_setup_launch_days,
      timeline_feedback_collection_days,
      timeline_normalization_days,
      timeline_release_days,
      timeline_start: new Date(timeline_start),
      timeline_end: new Date(timeline_end),
      is_automated,
      reminders_1,
      reminders_2,
      reminders_3,
      is_escalation,
      escalation_overdue_days,
      created_on: new Date(),
      department_ids
    };

    FeedbackCycleModel.createCycle(newCycle, (err, result) => {
      if (err) {
        console.error('DB Insert Error:', err);
        res.status(500).json({ error: 'Failed to save feedback cycle.' });
        return;
      }

      res.status(201).json({
        message: 'Feedback cycle saved successfully.',
        result: {
          id: result.insertId,
          ...newCycle,
        },
      });
    });
  } catch (error) {
    console.error('Unexpected Error:', error);
    res.status(500).json({ error: 'Failed to save feedback cycle.' });
  }
};

// Get All Feedback Cycles
export const getAllFeedbackCycles = (req: Request, res: Response) => {
  FeedbackCycleModel.getAllCycles((err, results) => {
    if (err) {
      console.error('DB Fetch Error:', err);
      res.status(500).json({ error: 'Failed to retrieve feedback cycles.' });
      return;
    }

    res.json(results);
  });
};


// Get All Feedback Cycles
export const getAllFeedbackCycleTypes = (req: Request, res: Response) => {
  FeedbackCycleModel.getAllCycleTypes((err, results) => {
    if (err) {
      console.error('DB Fetch Error:', err);
      return res.status(500).json({ error: 'Failed to retrieve feedback cycles types.' });
    }
    res.json(results);
  });
};

// Delete Feedback Cycle
export const deleteFeedbackCycle = (req: Request, res: Response): void => {
  const id = Number(req.params.id);

  FeedbackCycleModel.deleteCycle(id, (err, result) => {
    if (err) {
      console.error('DB Delete Error:', err);
      res.status(500).json({ error: 'Failed to delete feedback cycle.' });
      return;
    }

    res.json({ message: 'Feedback cycle deleted successfully.', result });
  });
};

// Update Feedback Cycle
export const updateFeedbackCycle = (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const {
    cycle_name,
    cycle_type_id,
    description,
    timeline_setup_launch_days,
    timeline_feedback_collection_days,
    timeline_normalization_days,
    timeline_release_days,
    timeline_start,
    timeline_end,
    is_automated,
    reminders_1,
    reminders_2,
    reminders_3,
    is_escalation,
    escalation_overdue_days,
    department_ids
  } = req.body;

  const updatedCycle: FeedbackCycle = {
    cycle_id: id,
    cycle_name,
    cycle_type_id,
    description,
    timeline_setup_launch_days,
    timeline_feedback_collection_days,
    timeline_normalization_days,
    timeline_release_days,
    timeline_start: new Date(timeline_start),
    timeline_end: new Date(timeline_end),
    is_automated,
    reminders_1,
    reminders_2,
    reminders_3,
    is_escalation,
    escalation_overdue_days,
    department_ids
  };

  FeedbackCycleModel.updateCycle(updatedCycle, (err, result) => {
    if (err) {
      console.error('DB Update Error:', err);
      res.status(500).json({ error: 'Failed to update feedback cycle.' });
      return;
    }

    res.json({
      message: 'Feedback cycle updated successfully.',
      result
    });
  });
};
