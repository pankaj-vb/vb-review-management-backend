// src/models/EmailTemplate.ts
import connection from '../config/db';
import { EmailTemplate } from '../types/EmailTemplate';

// Utility to promisify connection.query
function query(sql: string, params?: any[]): Promise<any> {
  return new Promise((resolve, reject) => {
    connection.query(sql, params || [], (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
}

const FeedbackEmailTempModel = {
  /**
   * Create a new email template
   */
  createEmailTemplate: async (templateData: EmailTemplate, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const insertQuery = `
      INSERT INTO email_template (
        template_name,
        template_type_id,
        template_subject,
        email_content,
        created_on
      ) VALUES (?, ?, ?, ?, ?)
    `;
    connection.query(
      insertQuery,
      [
        templateData.template_name,
        templateData.template_type_id,
        templateData.template_subject,
        templateData.email_content,
        templateData.created_on
      ],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  },

  /**
   * Delete email template by ID
   */
  deleteEmailTemplate: async (id: number, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const deleteQuery = 'DELETE FROM email_template WHERE template_id = ?';
    connection.query(deleteQuery, [id], (err: Error | null, result?: any) => {
      callback(err, result);
    });
  },

  /**
   * Get all email templates
   */
  getAllEmailTemplates: async (callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = `
      SELECT et.*, tt.title as template_type_title
      FROM email_template et
      LEFT JOIN email_template_type tt ON et.template_type_id = tt.template_type_id
    `;
    connection.query(queryStr, [], (err: Error | null, result?: any) => {
      callback(err, result);
    });
  },

  /**
   * Get Email Template by template_id
   * @param id
   * @param callback
   */
  getEmailTemplateById: async (template_id: number, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const queryStr = `
      SELECT et.*, tt.title as template_type_title
      FROM email_template et
      LEFT JOIN email_template_type tt ON et.template_type_id = tt.template_type_id
      WHERE et.template_id = ?
    `;
    connection.query(queryStr, [template_id], (err: Error | null, result?: any) => {
      callback(err, result);
    });
  },

  /**
   * Update an email template
   */
  updateEmailTemplate: async (templateData: EmailTemplate, callback: (err: Error | null, result?: any) => void): Promise<void> => {
    const updateQuery = `
      UPDATE email_template
      SET
        template_name = ?,
        template_type_id = ?,
        template_subject = ?,
        email_content = ?
      WHERE template_id = ?
    `;
    connection.query(
      updateQuery,
      [
        templateData.template_name,
        templateData.template_type_id,
        templateData.template_subject,
        templateData.email_content,
        templateData.template_id
      ],
      (err: Error | null, result?: any) => {
        callback(err, result);
      }
    );
  }
};

export default FeedbackEmailTempModel;
