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
const db_1 = __importDefault(require("../config/db"));
const util_1 = require("util");
// Utility to promisify connection.query
function query(sql, params) {
    return new Promise((resolve, reject) => {
        db_1.default.query(sql, params || [], (err, results) => {
            if (err)
                return reject(err);
            resolve(results);
        });
    });
}
// Promisify MySQL connection methods
const beginTransactionAsync = (0, util_1.promisify)(db_1.default.beginTransaction).bind(db_1.default);
const queryAsync = (0, util_1.promisify)(db_1.default.query).bind(db_1.default);
const commitAsync = (0, util_1.promisify)(db_1.default.commit).bind(db_1.default);
const rollbackAsync = (0, util_1.promisify)(db_1.default.rollback).bind(db_1.default);
const FeedbackCycleModel = {
    /**
     * Creates a new feedback cycle
     */
    createCycle: (cycleData, callback) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const queryAsync = (sql, values) => {
                return new Promise((resolve, reject) => {
                    db_1.default.query(sql, values, (err, result) => {
                        if (err)
                            reject(err);
                        else
                            resolve(result);
                    });
                });
            };
            // Start transaction
            yield beginTransactionAsync();
            const insertCycleQuery = `
        INSERT INTO feedback_cycles (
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
          escalation_overdue_days
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
            const cycleValues = [
                cycleData.cycle_name,
                cycleData.cycle_type_id,
                cycleData.description,
                cycleData.timeline_setup_launch_days,
                cycleData.timeline_feedback_collection_days,
                cycleData.timeline_normalization_days,
                cycleData.timeline_release_days,
                cycleData.timeline_start,
                cycleData.timeline_end,
                cycleData.is_automated,
                cycleData.reminders_1,
                cycleData.reminders_2,
                cycleData.reminders_3,
                cycleData.is_escalation,
                cycleData.escalation_overdue_days
            ];
            const cycleResult = yield queryAsync(insertCycleQuery, cycleValues);
            const insertedCycleId = cycleResult.insertId;
            // Insert into feedback_cycle_departments
            if (cycleData.department_ids && Array.isArray(cycleData.department_ids)) {
                const insertDepartmentQuery = `
          INSERT INTO feedback_cycle_departments (cycle_id, department_id) VALUES (?, ?)
        `;
                yield Promise.all(cycleData.department_ids.map((dept) => queryAsync(insertDepartmentQuery, [insertedCycleId, dept])));
            }
            // Commit transaction
            yield commitAsync();
            callback(null, Object.assign({ cycleId: insertedCycleId }, cycleResult));
        }
        catch (err) {
            console.error('Error in createCycle:', err);
            try {
                yield rollbackAsync();
            }
            catch (rollbackErr) {
                console.error('Rollback failed in createCycle:', rollbackErr);
            }
            callback(err, null);
        }
    }),
    /**
     * Get all feedback feedback_cycles
     */
    getAllCycles: (callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = 'SELECT fc.*, GROUP_CONCAT(fcd.department_id ORDER BY fcd.department_id) AS department_ids FROM feedback_cycles fc LEFT JOIN feedback_cycle_departments fcd ON fcd.cycle_id = fc.cycle_id GROUP BY fc.cycle_id ORDER BY fc.created_on DESC';
        db_1.default.query(queryStr, [], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Get all feedback feedback_cycle_tupes
     */
    getAllCycleTypes: (callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = 'SELECT * FROM feedback_cycle_types';
        db_1.default.query(queryStr, [], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Delete a feedback cycle by ID
     */
    deleteCycle: (id, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const deleteQuery = 'DELETE FROM feedback_cycles WHERE cycle_id = ?';
        db_1.default.query(deleteQuery, [id], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Update an existing feedback cycle
     */
    updateCycle: (cycleData, callback) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const queryAsync = (sql, values) => {
                return new Promise((resolve, reject) => {
                    db_1.default.query(sql, values, (err, result) => {
                        if (err)
                            reject(err);
                        else
                            resolve(result);
                    });
                });
            };
            yield beginTransactionAsync();
            const updateCycleQuery = `
      UPDATE feedback_cycles SET
        cycle_name = ?,
        cycle_type_id = ?,
        description = ?,
        timeline_setup_launch_days = ?,
        timeline_feedback_collection_days = ?,
        timeline_normalization_days = ?,
        timeline_release_days = ?,
        timeline_start = ?,
        timeline_end = ?,
        is_automated = ?,
        reminders_1 = ?,
        reminders_2 = ?,
        reminders_3 = ?,
        is_escalation = ?,
        escalation_overdue_days = ?
      WHERE cycle_id = ?
    `;
            const updateValues = [
                cycleData.cycle_name,
                cycleData.cycle_type_id,
                cycleData.description,
                cycleData.timeline_setup_launch_days,
                cycleData.timeline_feedback_collection_days,
                cycleData.timeline_normalization_days,
                cycleData.timeline_release_days,
                cycleData.timeline_start,
                cycleData.timeline_end,
                cycleData.is_automated,
                cycleData.reminders_1,
                cycleData.reminders_2,
                cycleData.reminders_3,
                cycleData.is_escalation,
                cycleData.escalation_overdue_days,
                cycleData.cycle_id
            ];
            const result = yield queryAsync(updateCycleQuery, updateValues);
            // Delete old department entries
            const deleteDeptQuery = `DELETE FROM feedback_cycle_departments WHERE cycle_id = ?`;
            yield queryAsync(deleteDeptQuery, [cycleData.cycle_id]);
            // Insert updated departments
            if (cycleData.department_ids && Array.isArray(cycleData.department_ids)) {
                const insertDeptQuery = `INSERT INTO feedback_cycle_departments (cycle_id, department_id) VALUES (?, ?)`;
                yield Promise.all(cycleData.department_ids.map((dept) => queryAsync(insertDeptQuery, [cycleData.cycle_id, dept])));
            }
            yield commitAsync();
            callback(null, result);
        }
        catch (err) {
            console.error('Error in updateCycle:', err);
            try {
                yield rollbackAsync();
            }
            catch (rollbackErr) {
                console.error('Rollback failed in updateCycle:', rollbackErr);
            }
            callback(err, null);
        }
    }),
};
exports.default = FeedbackCycleModel;
