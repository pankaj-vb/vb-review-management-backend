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
// src/models/Department.ts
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
   * Creates a new department
   * @param departmentData - Data for new department (password will be hashed)
   * @returns Promise with insert result
   */
    createDepartment: (departmentData, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const insertQuery = 'INSERT INTO departments (department_name, department_desc) VALUES (?, ?)';
        db_1.default.query(insertQuery, [departmentData.department_name, departmentData.department_desc], (err, result) => {
            callback(err, result);
        });
    }),
    deleteDepartment: (id, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const updateQuery = 'DELETE FROM departments WHERE department_id = ?';
        db_1.default.query(updateQuery, [id], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Get all departments
     * @returns Promise resolving to Department or undefined if not found
     */
    getAllDepartments: (callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = 'SELECT d.*, u.name as department_head FROM departments d LEFT JOIN users u on u.uid = d.department_head';
        db_1.default.query(queryStr, [], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Update department
     * @returns Promise resolving to Department or undefined if not found
     */
    updateDepartment: (departmentData, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const insertQuery = 'Update departments set department_name = ? WHERE department_id = ?';
        db_1.default.query(insertQuery, [departmentData.department_name, departmentData.department_id], (err, result) => {
            callback(err, result);
        });
    }),
};
exports.default = DepartmentModel;
