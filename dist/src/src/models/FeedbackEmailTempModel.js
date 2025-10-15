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
// src/models/EmailTemplate.ts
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
const FeedbackEmailTempModel = {
    /**
     * Create a new email template
     */
    createEmailTemplate: (templateData, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const insertQuery = `
      INSERT INTO email_template (
        template_name,
        template_type_id,
        template_subject,
        email_content,
        created_on
      ) VALUES (?, ?, ?, ?, ?)
    `;
        db_1.default.query(insertQuery, [
            templateData.template_name,
            templateData.template_type_id,
            templateData.template_subject,
            templateData.email_content,
            templateData.created_on
        ], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Delete email template by ID
     */
    deleteEmailTemplate: (id, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const deleteQuery = 'DELETE FROM email_template WHERE template_id = ?';
        db_1.default.query(deleteQuery, [id], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Get all email templates
     */
    getAllEmailTemplates: (callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = `
      SELECT et.*, tt.title as template_type_title
      FROM email_template et
      LEFT JOIN email_template_type tt ON et.template_type_id = tt.template_type_id
    `;
        db_1.default.query(queryStr, [], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Get Email Template by template_id
     * @param id
     * @param callback
     */
    getEmailTemplateById: (template_id, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const queryStr = `
      SELECT et.*, tt.title as template_type_title
      FROM email_template et
      LEFT JOIN email_template_type tt ON et.template_type_id = tt.template_type_id
      WHERE et.template_id = ?
    `;
        db_1.default.query(queryStr, [template_id], (err, result) => {
            callback(err, result);
        });
    }),
    /**
     * Update an email template
     */
    updateEmailTemplate: (templateData, callback) => __awaiter(void 0, void 0, void 0, function* () {
        const updateQuery = `
      UPDATE email_template
      SET
        template_name = ?,
        template_type_id = ?,
        template_subject = ?,
        email_content = ?
      WHERE template_id = ?
    `;
        db_1.default.query(updateQuery, [
            templateData.template_name,
            templateData.template_type_id,
            templateData.template_subject,
            templateData.email_content,
            templateData.template_id
        ], (err, result) => {
            callback(err, result);
        });
    })
};
exports.default = FeedbackEmailTempModel;
