import connection from '../config/db';
import { FeedbackCycle } from '../types/FeedbackCycle';

import { promisify } from 'util';

// Utility to promisify connection.query
function query(sql: string, params?: any[]): Promise<any> {
  return new Promise((resolve, reject) => {
    connection.query(sql, params || [], (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
}

// Promisify MySQL connection methods
const beginTransactionAsync = promisify(connection.beginTransaction).bind(connection);
const queryAsync = promisify(connection.query).bind(connection);
const commitAsync = promisify(connection.commit).bind(connection);
const rollbackAsync = promisify(connection.rollback).bind(connection);

const FeedbackCycleModel = {
  /**
   * Creates a new feedback cycle
   */
  createCycle: async (cycleData: any, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    try {

      const queryAsync = (sql: string, values?: any[]): Promise<any> => {
        return new Promise((resolve, reject) => {
          connection.query(sql, values, (err, result) => {
            if (err) reject(err);
            else resolve(result);
          });
        });
      };

      // Start transaction
      await beginTransactionAsync();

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

      const cycleResult: any = await queryAsync(insertCycleQuery, cycleValues);
      const insertedCycleId = cycleResult.insertId;

      // Insert into feedback_cycle_departments
      if (cycleData.department_ids && Array.isArray(cycleData.department_ids)) {
        const insertDepartmentQuery = `
          INSERT INTO feedback_cycle_departments (cycle_id, department_id) VALUES (?, ?)
        `;

        await Promise.all(
          cycleData.department_ids.map((dept: string) =>
            queryAsync(insertDepartmentQuery, [insertedCycleId, dept])
          )
        );
      }

      // Commit transaction
      await commitAsync();
      callback(null, { cycleId: insertedCycleId, ...cycleResult });

    } catch (err) {
      console.error('Error in createCycle:', err);
      try {
        await rollbackAsync();
      } catch (rollbackErr) {
        console.error('Rollback failed in createCycle:', rollbackErr);
      }
      callback(err as Error, null);
    }
  },

  /**
   * Get all feedback feedback_cycles
   */
  getAllCycles: async (callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = 'SELECT fc.*, GROUP_CONCAT(fcd.department_id ORDER BY fcd.department_id) AS department_ids FROM feedback_cycles fc LEFT JOIN feedback_cycle_departments fcd ON fcd.cycle_id = fc.cycle_id GROUP BY fc.cycle_id ORDER BY fc.created_on DESC';

    connection.query(queryStr, [], (err: Error | null, result?: any) => {
      callback(err, result);
    });
  },

  /**
   * Get all feedback feedback_cycle_tupes
   */
  getAllCycleTypes: async (callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = 'SELECT * FROM feedback_cycle_types';

    connection.query(queryStr, [], (err: Error | null, result?: any) => {
      callback(err, result);
    });
  },

  /**
   * Delete a feedback cycle by ID
   */
  deleteCycle: async (id: number, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const deleteQuery = 'DELETE FROM feedback_cycles WHERE cycle_id = ?';

    connection.query(deleteQuery, [id], (err: Error | null, result?: any) => {
      callback(err, result);
    });
  },

  /**
   * Update an existing feedback cycle
   */
  updateCycle: async (cycleData: any, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    try {

      const queryAsync = (sql: string, values?: any[]): Promise<any> => {
        return new Promise((resolve, reject) => {
          connection.query(sql, values, (err, result) => {
            if (err) reject(err);
            else resolve(result);
          });
        });
      };

      await beginTransactionAsync();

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

      const result = await queryAsync(updateCycleQuery, updateValues);

      // Delete old department entries
      const deleteDeptQuery = `DELETE FROM feedback_cycle_departments WHERE cycle_id = ?`;
      await queryAsync(deleteDeptQuery, [cycleData.cycle_id]);

      // Insert updated departments
      if (cycleData.department_ids && Array.isArray(cycleData.department_ids)) {
        const insertDeptQuery = `INSERT INTO feedback_cycle_departments (cycle_id, department_id) VALUES (?, ?)`;

        await Promise.all(
          cycleData.department_ids.map((dept: string) =>
            queryAsync(insertDeptQuery, [cycleData.cycle_id, dept])
          )
        );
      }

      await commitAsync();
      callback(null, result);

    } catch (err) {
      console.error('Error in updateCycle:', err);
      try {
        await rollbackAsync();
      } catch (rollbackErr) {
        console.error('Rollback failed in updateCycle:', rollbackErr);
      }
      callback(err as Error, null);
    }
  },

};

export default FeedbackCycleModel;
