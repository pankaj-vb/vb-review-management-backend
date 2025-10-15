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
exports.updateFeedbackCycle = exports.deleteFeedbackCycle = exports.getAllFeedbackCycleTypes = exports.getAllFeedbackCycles = exports.createFeedbackCycle = void 0;
const FeedbackCycleModel_1 = __importDefault(require("../models/FeedbackCycleModel"));
// Create Feedback Cycle
const createFeedbackCycle = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { cycle_name, cycle_type_id, description, timeline_setup_launch_days, timeline_feedback_collection_days, timeline_normalization_days, timeline_release_days, timeline_start, timeline_end, is_automated, reminders_1, reminders_2, reminders_3, is_escalation, escalation_overdue_days, department_ids } = req.body;
    try {
        const newCycle = {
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
        FeedbackCycleModel_1.default.createCycle(newCycle, (err, result) => {
            if (err) {
                console.error('DB Insert Error:', err);
                res.status(500).json({ error: 'Failed to save feedback cycle.' });
                return;
            }
            res.status(201).json({
                message: 'Feedback cycle saved successfully.',
                result: Object.assign({ id: result.insertId }, newCycle),
            });
        });
    }
    catch (error) {
        console.error('Unexpected Error:', error);
        res.status(500).json({ error: 'Failed to save feedback cycle.' });
    }
});
exports.createFeedbackCycle = createFeedbackCycle;
// Get All Feedback Cycles
const getAllFeedbackCycles = (req, res) => {
    FeedbackCycleModel_1.default.getAllCycles((err, results) => {
        if (err) {
            console.error('DB Fetch Error:', err);
            res.status(500).json({ error: 'Failed to retrieve feedback cycles.' });
            return;
        }
        res.json(results);
    });
};
exports.getAllFeedbackCycles = getAllFeedbackCycles;
// Get All Feedback Cycles
const getAllFeedbackCycleTypes = (req, res) => {
    FeedbackCycleModel_1.default.getAllCycleTypes((err, results) => {
        if (err) {
            console.error('DB Fetch Error:', err);
            return res.status(500).json({ error: 'Failed to retrieve feedback cycles types.' });
        }
        res.json(results);
    });
};
exports.getAllFeedbackCycleTypes = getAllFeedbackCycleTypes;
// Delete Feedback Cycle
const deleteFeedbackCycle = (req, res) => {
    const id = Number(req.params.id);
    FeedbackCycleModel_1.default.deleteCycle(id, (err, result) => {
        if (err) {
            console.error('DB Delete Error:', err);
            res.status(500).json({ error: 'Failed to delete feedback cycle.' });
            return;
        }
        res.json({ message: 'Feedback cycle deleted successfully.', result });
    });
};
exports.deleteFeedbackCycle = deleteFeedbackCycle;
// Update Feedback Cycle
const updateFeedbackCycle = (req, res) => {
    const id = Number(req.params.id);
    const { cycle_name, cycle_type_id, description, timeline_setup_launch_days, timeline_feedback_collection_days, timeline_normalization_days, timeline_release_days, timeline_start, timeline_end, is_automated, reminders_1, reminders_2, reminders_3, is_escalation, escalation_overdue_days, department_ids } = req.body;
    const updatedCycle = {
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
    FeedbackCycleModel_1.default.updateCycle(updatedCycle, (err, result) => {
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
exports.updateFeedbackCycle = updateFeedbackCycle;
