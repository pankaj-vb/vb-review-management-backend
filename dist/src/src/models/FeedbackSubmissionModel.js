"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/models/Feedback.ts
const db_1 = __importDefault(require("../config/db"));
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
const FeedbackSubmissionModel = {
    /**
   * Creates a new feedback.
   * @param  feedbackData - Data for new feedback
   * @returns Promise with insert result
   */
    createFeedback: (feedbackData, callback) => {
        const checkQuery = `
    SELECT feedback_id FROM feedback_submissions
    WHERE uid = ? AND feedback_cycle_id = ?
  `;
        // calculate the aggregate value
        const weightedScore = (feedbackData.projects * 0.40 +
            feedbackData.core_skills * 0.15 +
            feedbackData.innovation * 0.15 +
            feedbackData.team_dynamics * 0.15 +
            feedbackData.org_impact * 0.15);
        const aggregate = Math.round(weightedScore * 25);
        db_1.default.query(checkQuery, [feedbackData.uid, feedbackData.cycle_id], (checkErr, checkResult) => {
            if (checkErr) {
                return callback(checkErr);
            }
            if (checkResult && checkResult.length > 0) {
                // Feedback already exists, perform update
                const updateQuery = `
        UPDATE feedback_submissions
        SET assessment_for = ?, projects = ?, core_skills = ?, innovation = ?,
            team_dynamics = ?, org_impact = ?, aggregate = ?, comments = ?,
            status = ?, is_normalized = ?, normalization_reason_id = ?
        WHERE uid = ? AND feedback_cycle_id = ?
      `;
                db_1.default.query(updateQuery, [
                    feedbackData.assessment_for,
                    feedbackData.projects,
                    feedbackData.core_skills,
                    feedbackData.innovation,
                    feedbackData.team_dynamics,
                    feedbackData.org_impact,
                    aggregate,
                    feedbackData.comments,
                    feedbackData.status,
                    feedbackData.is_normalized,
                    feedbackData.normalization_reason_id,
                    feedbackData.uid,
                    feedbackData.cycle_id,
                ], (updateErr, updateResult) => {
                    callback(updateErr, updateResult);
                });
            }
            else {
                // No existing feedback, perform insert
                const insertQuery = `
        INSERT INTO feedback_submissions
        (uid, feedback_cycle_id, assessment_for, projects, core_skills,
         innovation, team_dynamics, org_impact, aggregate, comments,
         status, is_normalized, normalization_reason_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
                db_1.default.query(insertQuery, [
                    feedbackData.uid,
                    feedbackData.cycle_id,
                    feedbackData.assessment_for,
                    feedbackData.projects,
                    feedbackData.core_skills,
                    feedbackData.innovation,
                    feedbackData.team_dynamics,
                    feedbackData.org_impact,
                    aggregate,
                    feedbackData.comments,
                    feedbackData.status,
                    feedbackData.is_normalized,
                    feedbackData.normalization_reason_id,
                ], (insertErr, insertResult) => {
                    callback(insertErr, insertResult);
                });
            }
        });
    },
    /**
     * Finds a feedback by uid.
     * @param uid - User uid for lookup
     * @returns Promise resolving to User or undefined if not found
     */
    findFeedbackByUid: (uid, callback) => {
        const queryStr = 'SELECT * FROM feedback_submissions WHERE uid = ?';
        db_1.default.query(queryStr, [uid], (err, result) => {
            callback(err, result);
        });
    },
    /**
     * Fetch feedback
     * @param month
     * @param year
     * @param callback
     */
    fetchFeedback: (month, year, callback) => {
        const queryStr = 'SELECT f.*, u.name FROM users u LEFT JOIN feedback_submissions f ON u.uid = f.uid WHERE MONTH(assessment_for) = ? AND YEAR(assessment_for) = ?';
        db_1.default.query(queryStr, [month, year], (err, result) => {
            callback(err, result);
        });
    },
    /**
   * Fetch all feedback for the users which are there
   * in the department for the given cycle
   * @param month
   * @param year
   * @param callback
   */
    fetchAllFeedback: (cycle_id, status, manager_uid, callback) => {
        var queryStr = 'SELECT u.uid as user_id, u.employee_id, u.email, u.name, u.department_id, eg.grade_id, eg.grade_title, d.department_name, fs.*, nr.normalization_reason_title, um.manager_uid, um.name as manager_name FROM users u LEFT JOIN departments d on d.department_id = u.department_id LEFT JOIN employee_grade eg ON eg.grade_id = u.grade LEFT JOIN feedback_submissions fs ON fs.uid = u.uid LEFT JOIN users um ON um.uid = u.manager_uid LEFT JOIN normalization_reasons nr ON nr.id = fs.normalization_reason_id WHERE u.department_id IN (SELECT department_id FROM feedback_cycle_departments WHERE cycle_id = ?)';
        var values = [cycle_id];
        if (status && status !== 2) {
            queryStr = 'SELECT u.uid as user_id, u.employee_id, u.email, u.name, u.department_id, eg.grade_id, eg.grade_title, d.department_name, fs.*, nr.normalization_reason_title, um.manager_uid, um.name as manager_name FROM users u LEFT JOIN departments d on d.department_id = u.department_id LEFT JOIN employee_grade eg ON eg.grade_id = u.grade LEFT JOIN feedback_submissions fs ON fs.uid = u.uid LEFT JOIN users um ON um.uid = u.manager_uid LEFT JOIN normalization_reasons nr ON nr.id = fs.normalization_reason_id WHERE u.department_id IN (SELECT department_id FROM feedback_cycle_departments WHERE cycle_id = ?) AND fs.status = ?';
            values = [cycle_id, status];
        }
        if (manager_uid) {
            queryStr += ' AND u.manager_uid = ?';
            values = [...values, manager_uid];
        }
        db_1.default.query(queryStr, values, (err, result) => {
            callback(err, result);
        });
    },
    /**
     * Update feedback for normalization
     * @param normalizedData
     * @param callback
     */
    updateFeedbackNormalization: (normalizedData, callback) => {
        var queryStr = '';
        var dataParam = [];
        // If HR approves then update the hr_status only with
        // the current values
        if (Number(normalizedData.hr_status) == 2) {
            queryStr = 'UPDATE feedback_submissions SET hr_status = ? WHERE uid = ? AND feedback_cycle_id = ?';
            dataParam = [normalizedData.hr_status, normalizedData.uid, normalizedData.cycle_id];
        }
        else {
            // If HR adjusts then update the hr_status and normalized values
            queryStr = 'UPDATE feedback_submissions SET hr_status = ?, is_normalized = ?, normalization_reason_id = ?, normalized_score = ? WHERE uid = ? AND feedback_cycle_id = ?';
            dataParam = [normalizedData.hr_status, normalizedData.is_normalized, normalizedData.normalization_reason_id, normalizedData.normalized_score, normalizedData.uid, normalizedData.cycle_id];
        }
        db_1.default.query(queryStr, dataParam, (err, result) => {
            callback(err, result);
        });
    },
    /**
     * fetch all the roles with employee count for the cycle_id
     * @param cycle_id
     * @param callback
     */
    fetchFeedbackRoles: (cycle_id, callback) => {
        const queryStr = 'SELECT COUNT(u.uid) total_employees, d.department_id, d.department_name FROM feedback_submissions fs LEFT JOIN users u ON u.uid = fs.uid LEFT JOIN departments d ON d.department_id = u.department_id WHERE fs.feedback_cycle_id = ? GROUP BY d.department_id;';
        db_1.default.query(queryStr, [cycle_id], (err, result) => {
            callback(err, result);
        });
    },
    /**
     * Release Feedback
     * @param releaseData
     * @param callback
     */
    releaseEmpoyeeFeedback: (releaseData, callback) => {
        const queryStr = 'UPDATE feedback_submissions SET is_released = 1 WHERE feedback_cycle_id = ?';
        db_1.default.query(queryStr, [releaseData.cycle_id], (err, result) => {
            callback(err, result);
        });
    }
    /*
  
    SELECT fcd.department_id FROM feedback_cycle_departments fcd WHERE cycle_id = 1
  
  
  
    SELECT u.uid as user_id, u.name, fs.* FROM users u
    LEFT JOIN feedback_cycle_departments fcd ON u.department_id = fcd.department_id
    LEFT JOIN feedback_submissions fs ON fs.feedback_cycle_id = fcd.cycle_id
    WHERE fcd.cycle_id = 1
  
  
  
    */
};
exports.default = FeedbackSubmissionModel;
