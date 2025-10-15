// src/models/Department.ts
import connection from '../config/db';
import { Department } from '../types/Department';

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
 * Creates a new department
 * @param departmentData - Data for new department (password will be hashed)
 * @returns Promise with insert result
 */
  createDepartment: async (departmentData: Department, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const insertQuery = 'INSERT INTO departments (department_name, department_desc) VALUES (?, ?)';
    connection.query(
      insertQuery,
      [departmentData.department_name, departmentData.department_desc],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  deleteDepartment: async (id: number, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const updateQuery = 'DELETE FROM departments WHERE department_id = ?';
    connection.query(
      updateQuery,
      [id],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
   * Get all departments
   * @returns Promise resolving to Department or undefined if not found
   */
  getAllDepartments: async (callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = 'SELECT d.*, u.name as department_head FROM departments d LEFT JOIN users u on u.uid = d.department_head';
    connection.query(
      queryStr,
      [],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
   * Update department
   * @returns Promise resolving to Department or undefined if not found
   */
  updateDepartment: async (departmentData: Department, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const insertQuery = 'Update departments set department_name = ? WHERE department_id = ?';
    connection.query(
      insertQuery,
      [departmentData.department_name, departmentData.department_id],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

}

export default DepartmentModel;
