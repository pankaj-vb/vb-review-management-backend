// src/controllers/EmailTemplateController.ts
import { Request, Response } from 'express';
import EmailTemplateModel from '../models/FeedbackEmailTempModel';
import { EmailTemplate } from '../types/EmailTemplate';

// Create Email Template
export const createEmailTemplate = async (req: Request, res: Response): Promise<void> => {
  const {
    template_name,
    template_type_id,
    template_subject,
    email_content
  } = req.body;

  try {
    const newTemplate: EmailTemplate = {
      template_name,
      template_type_id: Number(template_type_id),
      template_subject,
      email_content,
      created_on: new Date()
    };

    EmailTemplateModel.createEmailTemplate(newTemplate, (err, result) => {
      if (err) {
        console.error('DB Insert Error:', err);
        res.status(500).json({ error: 'Failed to save email template.' });
        return;
      }

      res.status(201).json({
        message: 'Email template saved successfully.',
        result: {
          id: result.insertId,
          ...newTemplate,
        },
      });
    });
  } catch (error) {
    console.error('Unexpected Error:', error);
    res.status(500).json({ error: 'Failed to save email template.' });
  }
};

// Get All Email Templates
export const getAllEmailTemplates = (req: Request, res: Response): void => {
  EmailTemplateModel.getAllEmailTemplates((err, results) => {
    if (err) {
      console.error('DB Fetch Error:', err);
      res.status(500).json({ error: 'Failed to retrieve email templates.' });
      return;
    }

    res.json(results);
  });
};

// Get Email Template by ID
export const getEmailTemplateById = (req: Request, res: Response): void => {
  const template_id = Number(req.params.id);

  EmailTemplateModel.getEmailTemplateById(template_id, (err, result) => {
    if (err) {
      console.error('DB Fetch Error:', err);
      res.status(500).json({ error: 'Failed to retrieve email template.' });
      return;
    }

    res.json(result);
  });
};

// Delete Email Template
export const deleteEmailTemplate = (req: Request, res: Response): void => {
  const id = Number(req.params.id);

  EmailTemplateModel.deleteEmailTemplate(id, (err, result) => {
    if (err) {
      console.error('DB Delete Error:', err);
      res.status(500).json({ error: 'Failed to delete email template.' });
      return;
    }

    res.json({ message: 'Email template deleted successfully.', result });
  });
};

// Update Email Template
export const updateEmailTemplate = (req: Request, res: Response): void => {
  const id = Number(req.params.id);
  const {
    template_name,
    template_type_id,
    template_subject,
    email_content
  } = req.body;

  const updatedTemplate: EmailTemplate = {
    template_id: id,
    template_name,
    template_type_id: Number(template_type_id),
    template_subject,
    email_content,
    created_on: new Date() // optional, not required on update unless you're tracking updates
  };

  EmailTemplateModel.updateEmailTemplate(updatedTemplate, (err, result) => {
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
