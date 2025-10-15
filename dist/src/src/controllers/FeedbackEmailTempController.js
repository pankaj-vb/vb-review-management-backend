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
exports.updateEmailTemplate = exports.deleteEmailTemplate = exports.getEmailTemplateById = exports.getAllEmailTemplates = exports.createEmailTemplate = void 0;
const FeedbackEmailTempModel_1 = __importDefault(require("../models/FeedbackEmailTempModel"));
// Create Email Template
const createEmailTemplate = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { template_name, template_type_id, template_subject, email_content } = req.body;
    try {
        const newTemplate = {
            template_name,
            template_type_id: Number(template_type_id),
            template_subject,
            email_content,
            created_on: new Date()
        };
        FeedbackEmailTempModel_1.default.createEmailTemplate(newTemplate, (err, result) => {
            if (err) {
                console.error('DB Insert Error:', err);
                res.status(500).json({ error: 'Failed to save email template.' });
                return;
            }
            res.status(201).json({
                message: 'Email template saved successfully.',
                result: Object.assign({ id: result.insertId }, newTemplate),
            });
        });
    }
    catch (error) {
        console.error('Unexpected Error:', error);
        res.status(500).json({ error: 'Failed to save email template.' });
    }
});
exports.createEmailTemplate = createEmailTemplate;
// Get All Email Templates
const getAllEmailTemplates = (req, res) => {
    FeedbackEmailTempModel_1.default.getAllEmailTemplates((err, results) => {
        if (err) {
            console.error('DB Fetch Error:', err);
            res.status(500).json({ error: 'Failed to retrieve email templates.' });
            return;
        }
        res.json(results);
    });
};
exports.getAllEmailTemplates = getAllEmailTemplates;
// Get Email Template by ID
const getEmailTemplateById = (req, res) => {
    const template_id = Number(req.params.id);
    FeedbackEmailTempModel_1.default.getEmailTemplateById(template_id, (err, result) => {
        if (err) {
            console.error('DB Fetch Error:', err);
            res.status(500).json({ error: 'Failed to retrieve email template.' });
            return;
        }
        res.json(result);
    });
};
exports.getEmailTemplateById = getEmailTemplateById;
// Delete Email Template
const deleteEmailTemplate = (req, res) => {
    const id = Number(req.params.id);
    FeedbackEmailTempModel_1.default.deleteEmailTemplate(id, (err, result) => {
        if (err) {
            console.error('DB Delete Error:', err);
            res.status(500).json({ error: 'Failed to delete email template.' });
            return;
        }
        res.json({ message: 'Email template deleted successfully.', result });
    });
};
exports.deleteEmailTemplate = deleteEmailTemplate;
// Update Email Template
const updateEmailTemplate = (req, res) => {
    const id = Number(req.params.id);
    const { template_name, template_type_id, template_subject, email_content } = req.body;
    const updatedTemplate = {
        template_id: id,
        template_name,
        template_type_id: Number(template_type_id),
        template_subject,
        email_content,
        created_on: new Date() // optional, not required on update unless you're tracking updates
    };
    FeedbackEmailTempModel_1.default.updateEmailTemplate(updatedTemplate, (err, result) => {
        if (err) {
            console.error('DB Update Error:', err);
            res.status(500).json({ error: 'Failed to update email template.' });
            return;
        }
        res.json({
            message: 'Email template updated successfully.',
            result
        });
    });
};
exports.updateEmailTemplate = updateEmailTemplate;
