// src/models/KraModel.ts
import connection from '../config/db';
import { KRA } from '../types/KRA';

// Utility to promisify connection.query
function query(sql: string, params?: any[]): Promise<any> {
  return new Promise((resolve, reject) => {
    connection.query(sql, params || [], (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
}


const DepartmentModel = {

  /**
 * Creates a new KRA
 * @param KRAData - Data for new KRA (password will be hashed)
 * @returns Promise with insert result
 */
  createKRA: async (KRAData: KRA, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const insertQuery = 'INSERT INTO employee_kra (department_id, grade_id, kra_desc) VALUES (?, ?, ?)';
    connection.query(
      insertQuery,
      [KRAData.department_id, KRAData.grade_id, KRAData.kra_desc],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  editKRA: async (KRAData: KRA, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const updateQuery = 'UPDATE employee_kra SET department_id = ?, grade_id = ?, kra_desc = ? WHERE id = ?';
    connection.query(
      updateQuery,
      [KRAData.department_id, KRAData.grade_id, KRAData.kra_desc, KRAData.id],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  deleteKRA: async (id: number, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const updateQuery = 'DELETE FROM employee_kra WHERE id = ?';
    connection.query(
      updateQuery,
      [id],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
   * Get all KRAs
   * @returns Promise resolving to KRA or undefined if not found
   */
  getAllKRAs: async (callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = 'SELECT ek.*, g.grade_title, d.department_name FROM employee_kra ek LEFT JOIN employee_grade g on ek.grade_id = g.grade_id LEFT JOIN departments d on ek.department_id = d.department_id';

    connection.query(
      queryStr,
      [],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
  * Get all Grades
  * @returns Promise resolving to Grades or undefined if not found
  */
  getAllGrades: async (callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = 'SELECT * FROM employee_grade';

    connection.query(
      queryStr,
      [],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
   * Get KRAs based on the Department
   * @returns Promise resolving to KRA or undefined if not found
   */
  getDeparmentKRAs: async (department_id: number, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = 'SELECT ek.*, g.grade_title, d.department_name FROM employee_kra ek LEFT JOIN employee_grade g on ek.grade_id = g.grade_id LEFT JOIN departments d on ek.department_id = d.department_id WHERE ek.department_id = ?';

    connection.query(
      queryStr,
      [department_id],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
   * Get KRAs based on the Department and Grade
   * @returns Promise resolving to KRA or undefined if not found
   */
  getDeparmentGradeKRAs: async (department_id: number, grade_id: number, callback: (err: Error | null, result?: any) => void): Promise<void> => {

    const queryStr = 'SELECT ek.*, g.grade_title, d.department_name FROM employee_kra ek LEFT JOIN employee_grade g on ek.grade_id = g.grade_id LEFT JOIN departments d on ek.department_id = d.department_id WHERE ek.department_id = ? AND ek.grade_id = ?';

    connection.query(
      queryStr,
      [department_id, grade_id],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

}

export default DepartmentModel;
