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
// src/models/KraModel.ts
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
const DepartmentModel = {
    /**
   * Creates a new KRA
   * @param KRAData - Data for new KRA (password will be hashed)
   * @returns Promise with insert result
   */
    createKRA: (KRAData, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const insertQuery = 'INSERT INTO employee_kra (department_id, grade_id, kra_desc) VALUES (?, ?, ?)';
        db_1.default.query(insertQuery, [KRAData.department_id, KRAData.grade_id, KRAData.kra_desc], (err, result) => {
            callback(err, result);
        });
    }),
    editKRA: (KRAData, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const updateQuery = 'UPDATE employee_kra SET department_id = ?, grade_id = ?, kra_desc = ? WHERE id = ?';
        db_1.default.query(updateQuery, [KRAData.department_id, KRAData.grade_id, KRAData.kra_desc, KRAData.id], (err, result) => {
            callback(err, result);
        });
    }),
    deleteKRA: (id, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const updateQuery = 'DELETE FROM employee_kra WHERE id = ?';
        db_1.default.query(updateQuery, [id], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Get all KRAs
     * @returns Promise resolving to KRA or undefined if not found
     */
    getAllKRAs: (callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = 'SELECT ek.*, g.grade_title, d.department_name FROM employee_kra ek LEFT JOIN employee_grade g on ek.grade_id = g.grade_id LEFT JOIN departments d on ek.department_id = d.department_id';
        db_1.default.query(queryStr, [], (err, result) => {
            callback(err, result);
        });
    }),
    /**
    * Get all Grades
    * @returns Promise resolving to Grades or undefined if not found
    */
    getAllGrades: (callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = 'SELECT * FROM employee_grade';
        db_1.default.query(queryStr, [], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Get KRAs based on the Department
     * @returns Promise resolving to KRA or undefined if not found
     */
    getDeparmentKRAs: (department_id, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = 'SELECT ek.*, g.grade_title, d.department_name FROM employee_kra ek LEFT JOIN employee_grade g on ek.grade_id = g.grade_id LEFT JOIN departments d on ek.department_id = d.department_id WHERE ek.department_id = ?';
        db_1.default.query(queryStr, [department_id], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Get KRAs based on the Department and Grade
     * @returns Promise resolving to KRA or undefined if not found
     */
    getDeparmentGradeKRAs: (department_id, grade_id, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = 'SELECT ek.*, g.grade_title, d.department_name FROM employee_kra ek LEFT JOIN employee_grade g on ek.grade_id = g.grade_id LEFT JOIN departments d on ek.department_id = d.department_id WHERE ek.department_id = ? AND ek.grade_id = ?';
        db_1.default.query(queryStr, [department_id, grade_id], (err, result) => {
            callback(err, result);
        });
    }),
};
exports.default = DepartmentModel;
