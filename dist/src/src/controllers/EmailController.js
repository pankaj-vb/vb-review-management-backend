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
Object.defineProperty(exports, "__esModule", { value: true });
exports.replacePlaceholders = exports.sendEmail = void 0;
const emailTransporter_1 = require("../utils/emailTransporter");
const transporter = (0, emailTransporter_1.createTransporter)();
/**
 * Send email
 * @param req
 * @param res
 */
const sendEmail = (req, res, emailData) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log(emailData, 'emailData sendEmail');
        // const { to, subject, text, html } = emailData;
        const { subject, text, html } = emailData;
        const to = 'pankajguptaus8888@gmail.com';
        // Basic validation
        if (!to || !subject) {
            const errorResponse = {
                success: false,
                message: 'Email and subject are required'
            };
            return res.status(400).json(errorResponse);
        }
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to,
            subject,
            text: text || '',
            html: html || ''
        };
        console.log(mailOptions, 'mailOptions');
        yield transporter.sendMail(mailOptions);
        const successResponse = {
            success: true,
            message: 'Email sent successfully!'
        };
        res.json(successResponse);
    }
    catch (error) {
        console.error('Email error:', error);
        const errorResponse = {
            success: false,
            message: 'Failed to send email'
        };
        res.status(500).json(errorResponse);
    }
});
exports.sendEmail = sendEmail;
/**
 * Replace placeholders in a string (e.g., {{name}}, {{manager_name}})
 * with corresponding values from a data object.
 *
 * @param text The input text containing placeholders
 * @param data An object with key-value pairs for replacement
 * @returns The formatted string with placeholders replaced
 */
const replacePlaceholders = (text, data) => {
    return text.replace(/{{(.*?)}}/g, (_, key) => {
        var _a;
        const trimmedKey = key.trim(); // remove any accidental whitespace
        return (_a = data[trimmedKey]) !== null && _a !== void 0 ? _a : `{{${trimmedKey}}}`; // if no match, keep placeholder
    });
};
exports.replacePlaceholders = replacePlaceholders;
