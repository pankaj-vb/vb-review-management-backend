// src/models/User.ts
import connection from '../config/db';
import bcrypt from 'bcryptjs';
import { User } from '../types/User';

import { promisify } from 'util';

// Promisify MySQL connection methods (do this once, outside the function)
const beginTransactionAsync = promisify(connection.beginTransaction).bind(connection);
const queryAsync = promisify(connection.query).bind(connection);
const commitAsync = promisify(connection.commit).bind(connection);
const rollbackAsync = promisify(connection.rollback).bind(connection);

// Utility to promisify connection.query
function query(sql: string, params?: any[]): Promise<any> {
  return new Promise((resolve, reject) => {
    connection.query(sql, params || [], (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
}


const UserModel = {

  /**
 * Creates a new user with hashed password.
 * @param userData - Data for new user (password will be hashed)
 * @returns Promise with insert result
 */
  createUser: async (userData: User, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    console.log(userData, 'userData create');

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

      // Hash password
      // const hashedPassword = await bcrypt.hash(userData.password, 10);

      const {
        employee_id,
        email,
        grade,
        department_id,
        manager_uid,
        reporting_since_date,
        reporting_till_date,
        name,
        status,
        joining_date,
        dob,
        roles
      } = userData;

      const insertUserQuery = `
      INSERT INTO users (employee_id, email, grade, department_id, manager_uid, reporting_since_date, reporting_till_date, name, status, joining_date, dob)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

      const userResult: any = await queryAsync(insertUserQuery, [
        employee_id,
        email,
        grade,
        department_id,
        manager_uid,
        reporting_since_date,
        reporting_till_date,
        name,
        status,
        joining_date,
        dob
      ]);

      const userId = userResult.insertId;

      // Insert roles if provided
      if (roles && roles.length > 0) {
        const roleInsertQuery = 'INSERT INTO user_roles (uid, rid) VALUES (?, ?)';
        // Use Promise.all for parallel inserts (more efficient)
        await Promise.all(
          roles.map((roleId: number) => queryAsync(roleInsertQuery, [userId, roleId]))
        );
      }

      // Commit transaction
      await commitAsync();
      callback(null, { userId, ...userResult });

    } catch (err) {
      console.error('Error in createUser:', err);
      try {
        await rollbackAsync();
      } catch (rollbackErr) {
        console.error('Rollback failed:', rollbackErr);
      }
      callback(err as Error, null);
    }
  },

  /**
* Update user with hashed password.
* @param userData - Data for new user (password will be hashed)
* @returns Promise with insert result
*/
  updateUser: async (userData: User, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    console.log(userData, 'userData update');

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

      const {
        uid,
        employee_id,
        email,
        grade,
        department_id,
        manager_uid,
        reporting_since_date,
        reporting_till_date,
        name,
        status,
        joining_date,
        dob,
        roles
      } = userData;

      const updateUserQuery = `
      UPDATE users
      SET employee_id = ?, email = ?, grade = ?, department_id = ?, manager_uid = ?,
        reporting_since_date = ?, reporting_till_date = ?, name = ?, status = ?,
        joining_date = ?, dob = ?
       WHERE uid = ?
      `;

      const userResult: any = await queryAsync(updateUserQuery, [
        employee_id,
        email,
        grade,
        department_id,
        manager_uid,
        reporting_since_date,
        reporting_till_date,
        name,
        status,
        joining_date,
        dob,
        uid  // Added uid as the last parameter for WHERE clause
      ]);

      // Delete existing user_roles for the given uid
      const deleteRolesQuery = 'DELETE FROM user_roles WHERE uid = ?';
      await queryAsync(deleteRolesQuery, [uid]);

      // Insert roles if provided
      if (roles && roles.length > 0) {
        const roleInsertQuery = 'INSERT INTO user_roles (uid, rid) VALUES (?, ?)';
        // Use Promise.all for parallel inserts (more efficient)
        await Promise.all(
          roles.map((roleId: number) => queryAsync(roleInsertQuery, [uid, roleId]))  // Use uid instead of userId
        );
      }

      // Commit transaction
      await commitAsync();
      callback(null, { userId: uid, ...userResult });

    } catch (err) {
      console.error('Error in updateUser:', err);
      try {
        await rollbackAsync();
      } catch (rollbackErr) {
        console.error('Rollback failed:', rollbackErr);
      }
      callback(err as Error, null);
    }
  },


  // Get user by ID
  getUserById: async (uid: string, callback: (err: any, results: any) => void): Promise<void> => {
    const queryStr = 'SELECT * FROM users WHERE uid = ?';

    connection.query(
      queryStr,
      [uid],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
   * Finds a user by email.
   * @param email - User email for lookup
   * @returns Promise resolving to User or undefined if not found
   */
  findUserByEmail: async (email: string, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = "SELECT u.*, GROUP_CONCAT(ur.rid) AS role_ids, GROUP_CONCAT(r.title SEPARATOR ', ') AS role_names FROM users u LEFT JOIN user_roles ur ON u.uid = ur.uid LEFT JOIN roles r on ur.rid = r.rid WHERE email = ? GROUP BY u.uid LIMIT 1";

    connection.query(
      queryStr,
      [email],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
   * Finds a user by email.
   * @param email - User email for lookup
   * @returns Promise resolving to User or undefined if not found
   */
  getAllUsers: async (callback: (err: Error | null, result?: any) => void): Promise<void> => {
    // const queryStr = 'SELECT u.*, ur.rid, r.title as role_name, d.department_name, u2.name as manager, g.grade_title FROM users u LEFT JOIN user_roles ur ON u.uid = ur.uid LEFT JOIN roles r on ur.rid = r.rid LEFT JOIN departments d on d.department_id = u.department_id LEFT JOIN users u2 on u2.uid = u.uid LEFT JOIN employee_grade g on g.grade_id = u.grade';

    const queryStr = "SELECT u.*, GROUP_CONCAT(ur.rid) AS role_ids, GROUP_CONCAT(r.title SEPARATOR ', ') AS role_names, d.department_name, u2.name AS manager, g.grade_title FROM users u LEFT JOIN user_roles ur ON u.uid = ur.uid LEFT JOIN roles r ON ur.rid = r.rid LEFT JOIN departments d ON d.department_id = u.department_id LEFT JOIN users u2 ON u2.uid = u.uid LEFT JOIN employee_grade g ON g.grade_id = u.grade GROUP BY u.uid";

    connection.query(
      queryStr,
      [],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
   * Get All the managers
   * @param callback
   */
  getAllManagers: async (callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = 'SELECT * FROM users u LEFT JOIN user_roles ur on u.uid = ur.uid where ur.rid = 2';

    connection.query(
      queryStr,
      [],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
   * Get All user roles
   * @param callback
   */
  getAllUsersRoles: async (callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = 'SELECT * FROM roles';

    connection.query(
      queryStr,
      [],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

}

export default UserModel;
