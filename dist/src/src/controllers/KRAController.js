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
exports.getDeparmentKRAs = exports.getAllGrades = exports.getAllKRAs = exports.deleteKRA = exports.editKRA = exports.createKRA = void 0;
const KraModel_1 = __importDefault(require("../models/KraModel"));
// Handle KRA
const createKRA = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { department_id, grade_id, kra_desc, } = req.body;
    try {
        const newKRA = {
            department_id,
            grade_id,
            kra_desc,
        };
        // First validate if KRA already exists
        KraModel_1.default.getDeparmentGradeKRAs(department_id, grade_id, (err, results) => {
            if (err) {
                console.error('DB Query Error:', err);
                return res.status(500).json({ error: 'Failed to check existing KRA.' });
            }
            if (results.length > 0) {
                return res.status(409).json({ error: 'KRA already exists.' });
            }
            // If not exists, create a new one
            KraModel_1.default.createKRA(newKRA, (err, result) => {
                if (err) {
                    console.error('DB Insert Error:', err);
                    return res.status(500).json({ error: 'Failed to save KRA info.' }); //
                }
                return res.status(201).json({
                    message: 'KRA saved successfully.',
                    result: Object.assign({ id: result.insertId }, newKRA),
                });
            });
        });
    }
    catch (error) {
        console.error('Unexpected Error:', error);
        res.status(500).json({ error: 'Internal server error.' });
    }
});
exports.createKRA = createKRA;
// update KRA
const editKRA = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id, department_id, grade_id, kra_desc, } = req.body;
    try {
        const updateKRA = {
            id: id,
            department_id: department_id,
            grade_id: grade_id,
            kra_desc: kra_desc,
        };
        KraModel_1.default.editKRA(updateKRA, (err, result) => {
            if (err) {
                console.error('DB updated Error:', err);
                res.status(500).json({ error: 'Failed to update KRA info.' });
            }
            res.status(201).json({
                message: 'KRA updated successfully.',
                result: Object.assign({ id: result.insertId }, updateKRA),
            });
        });
    }
    catch (error) {
        console.error('DB Insert Error:', error);
        res.status(500).json({ error: 'Failed to save KRA info.' });
    }
});
exports.editKRA = editKRA;
// Delete KRA
const deleteKRA = (req, res) => {
    const id = Number(req.params.id);
    KraModel_1.default.deleteKRA(id, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to delete KRAs.' });
        }
        res.json(results);
    });
};
exports.deleteKRA = deleteKRA;
// Get all KRAs
const getAllKRAs = (req, res) => {
    KraModel_1.default.getAllKRAs((err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to retrieve KRAs.' });
        }
        res.json(results);
    });
};
exports.getAllKRAs = getAllKRAs;
// Get all Grades
const getAllGrades = (req, res) => {
    KraModel_1.default.getAllGrades((err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to retrieve Grades.' });
        }
        res.json(results);
    });
};
exports.getAllGrades = getAllGrades;
// Get KRAs based on the Department
const getDeparmentKRAs = (req, res) => {
    const department_id = Number(req.params.id);
    KraModel_1.default.getDeparmentKRAs(department_id, (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to retrieve KRAs.' });
        }
        res.json(results);
    });
};
exports.getDeparmentKRAs = getDeparmentKRAs;
