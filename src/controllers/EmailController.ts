import { Request, Response } from 'express';
import { createTransporter } from '../utils/emailTransporter';
import { EmailRequest, ApiResponse } from '../types/Email';

const transporter = createTransporter();

/**
 * Send email
 * @param req
 * @param res
 */
export const sendEmail = async (req: Request, res: Response, emailData: any) => {
  try {

    console.log(emailData, 'emailData sendEmail');

    // const { to, subject, text, html } = emailData;
    const { subject, text, html } = emailData;

    const to = 'pankajguptaus8888@gmail.com';

    // Basic validation
    if (!to || !subject) {
      const errorResponse: ApiResponse = {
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

    await transporter.sendMail(mailOptions);

    const successResponse: ApiResponse = {
      success: true,
      message: 'Email sent successfully!'
    };

    res.json(successResponse);
  } catch (error) {
    console.error('Email error:', error);

    const errorResponse: ApiResponse = {
      success: false,
      message: 'Failed to send email'
    };

    res.status(500).json(errorResponse);
  }
};


/**
 * Replace placeholders in a string (e.g., {{name}}, {{manager_name}})
 * with corresponding values from a data object.
 *
 * @param text The input text containing placeholders
 * @param data An object with key-value pairs for replacement
 * @returns The formatted string with placeholders replaced
 */
export const replacePlaceholders = (text: string, data: Record<string, string>): string => {
  return text.replace(/{{(.*?)}}/g, (_, key) => {
    const trimmedKey = key.trim(); // remove any accidental whitespace
    return data[trimmedKey] ?? `{{${trimmedKey}}}`; // if no match, keep placeholder
  });
};
