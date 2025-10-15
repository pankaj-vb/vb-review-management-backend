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
exports.updateDepartment = exports.deleteDepartment = exports.getAllDepartments = exports.createDepartment = void 0;
const DepartmentModel_1 = __importDefault(require("../models/DepartmentModel"));
// Handle Department
const createDepartment = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { department_name, department_desc } = req.body;
    try {
        const newDepartment = {
            department_name: department_name,
            department_desc: department_desc
        };
        DepartmentModel_1.default.createDepartment(newDepartment, (err, result) => {
            if (err) {
                console.error('DB Insert Error:', err);
                res.status(500).json({ error: 'Failed to save department info.' });
            }
            res.status(201).json({
                message: 'department saved successfully.',
                result: Object.assign({ id: result.insertId }, newDepartment),
            });
        });
    }
    catch (error) {
        console.error('DB Insert Error:', error);
        res.status(500).json({ error: 'Failed to save department info.' });
    }
});
exports.createDepartment = createDepartment;
// Get all Department
const getAllDepartments = (req, res) => {
    DepartmentModel_1.default.getAllDepartments((err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to retrieve department.' });
        }
        res.json(results);
    });
};
exports.getAllDepartments = getAllDepartments;
// Delete Department
const deleteDepartment = (req, res) => {
    const id = Number(req.params.id);
    DepartmentModel_1.default.deleteDepartment(id, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to delete Department.' });
        }
        res.json(results);
    });
};
exports.deleteDepartment = deleteDepartment;
// Update Department
const updateDepartment = (req, res) => {
    const id = Number(req.params.id);
    const { department_name, department_desc } = req.body;
    const departmentData = {
        department_id: id,
        department_name: department_name,
        department_desc: department_desc,
    };
    DepartmentModel_1.default.updateDepartment(departmentData, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to update department.' });
        }
        res.json(results);
    });
};
exports.updateDepartment = updateDepartment;
