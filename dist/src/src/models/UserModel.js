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
// src/models/User.ts
const db_1 = __importDefault(require("../config/db"));
const util_1 = require("util");
// Promisify MySQL connection methods (do this once, outside the function)
const beginTransactionAsync = (0, util_1.promisify)(db_1.default.beginTransaction).bind(db_1.default);
const queryAsync = (0, util_1.promisify)(db_1.default.query).bind(db_1.default);
const commitAsync = (0, util_1.promisify)(db_1.default.commit).bind(db_1.default);
const rollbackAsync = (0, util_1.promisify)(db_1.default.rollback).bind(db_1.default);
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
const UserModel = {
    /**
   * Creates a new user with hashed password.
   * @param userData - Data for new user (password will be hashed)
   * @returns Promise with insert result
   */
    createUser: (userData, callback) => __awaiter(void 0, void 0, void 0, function* () {
        console.log(userData, 'userData create');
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
            // Hash password
            // const hashedPassword = await bcrypt.hash(userData.password, 10);
            const { employee_id, email, grade, department_id, manager_uid, reporting_since_date, reporting_till_date, name, status, joining_date, dob, roles } = userData;
            const insertUserQuery = `
      INSERT INTO users (employee_id, email, grade, department_id, manager_uid, reporting_since_date, reporting_till_date, name, status, joining_date, dob)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
            const userResult = yield queryAsync(insertUserQuery, [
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
                yield Promise.all(roles.map((roleId) => queryAsync(roleInsertQuery, [userId, roleId])));
            }
            // Commit transaction
            yield commitAsync();
            callback(null, Object.assign({ userId }, userResult));
        }
        catch (err) {
            console.error('Error in createUser:', err);
            try {
                yield rollbackAsync();
            }
            catch (rollbackErr) {
                console.error('Rollback failed:', rollbackErr);
            }
            callback(err, null);
        }
    }),
    /**
  * Update user with hashed password.
  * @param userData - Data for new user (password will be hashed)
  * @returns Promise with insert result
  */
    updateUser: (userData, callback) => __awaiter(void 0, void 0, void 0, function* () {
        console.log(userData, 'userData update');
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
            const { uid, employee_id, email, grade, department_id, manager_uid, reporting_since_date, reporting_till_date, name, status, joining_date, dob, roles } = userData;
            const updateUserQuery = `
      UPDATE users
      SET employee_id = ?, email = ?, grade = ?, department_id = ?, manager_uid = ?,
        reporting_since_date = ?, reporting_till_date = ?, name = ?, status = ?,
        joining_date = ?, dob = ?
       WHERE uid = ?
      `;
            const userResult = yield queryAsync(updateUserQuery, [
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
                uid // Added uid as the last parameter for WHERE clause
            ]);
            // Delete existing user_roles for the given uid
            const deleteRolesQuery = 'DELETE FROM user_roles WHERE uid = ?';
            yield queryAsync(deleteRolesQuery, [uid]);
            // Insert roles if provided
            if (roles && roles.length > 0) {
                const roleInsertQuery = 'INSERT INTO user_roles (uid, rid) VALUES (?, ?)';
                // Use Promise.all for parallel inserts (more efficient)
                yield Promise.all(roles.map((roleId) => queryAsync(roleInsertQuery, [uid, roleId])) // Use uid instead of userId
                );
            }
            // Commit transaction
            yield commitAsync();
            callback(null, Object.assign({ userId: uid }, userResult));
        }
        catch (err) {
            console.error('Error in updateUser:', err);
            try {
                yield rollbackAsync();
            }
            catch (rollbackErr) {
                console.error('Rollback failed:', rollbackErr);
            }
            callback(err, null);
        }
    }),
    // Get user by ID
    getUserById: (uid, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = 'SELECT * FROM users WHERE uid = ?';
        db_1.default.query(queryStr, [uid], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Finds a user by email.
     * @param email - User email for lookup
     * @returns Promise resolving to User or undefined if not found
     */
    findUserByEmail: (email, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = "SELECT u.*, GROUP_CONCAT(ur.rid) AS role_ids, GROUP_CONCAT(r.title SEPARATOR ', ') AS role_names FROM users u LEFT JOIN user_roles ur ON u.uid = ur.uid LEFT JOIN roles r on ur.rid = r.rid WHERE email = ? GROUP BY u.uid LIMIT 1";
        db_1.default.query(queryStr, [email], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Finds a user by email.
     * @param email - User email for lookup
     * @returns Promise resolving to User or undefined if not found
     */
    getAllUsers: (callback) => __awaiter(void 0, void 0, void 0, function* () {
        // const queryStr = 'SELECT u.*, ur.rid, r.title as role_name, d.department_name, u2.name as manager, g.grade_title FROM users u LEFT JOIN user_roles ur ON u.uid = ur.uid LEFT JOIN roles r on ur.rid = r.rid LEFT JOIN departments d on d.department_id = u.department_id LEFT JOIN users u2 on u2.uid = u.uid LEFT JOIN employee_grade g on g.grade_id = u.grade';
        const queryStr = "SELECT u.*, GROUP_CONCAT(ur.rid) AS role_ids, GROUP_CONCAT(r.title SEPARATOR ', ') AS role_names, d.department_name, u2.name AS manager, g.grade_title FROM users u LEFT JOIN user_roles ur ON u.uid = ur.uid LEFT JOIN roles r ON ur.rid = r.rid LEFT JOIN departments d ON d.department_id = u.department_id LEFT JOIN users u2 ON u2.uid = u.uid LEFT JOIN employee_grade g ON g.grade_id = u.grade GROUP BY u.uid";
        db_1.default.query(queryStr, [], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Get All the managers
     * @param callback
     */
    getAllManagers: (callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = 'SELECT * FROM users u LEFT JOIN user_roles ur on u.uid = ur.uid where ur.rid = 2';
        db_1.default.query(queryStr, [], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Get All user roles
     * @param callback
     */
    getAllUsersRoles: (callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = 'SELECT * FROM roles';
        db_1.default.query(queryStr, [], (err, result) => {
            callback(err, result);
        });
    }),
};
exports.default = UserModel;
