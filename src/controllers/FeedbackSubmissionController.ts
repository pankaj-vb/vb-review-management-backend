// src/controllers/FeedbackController.ts
import { Request, Response } from 'express';
import FeedbackModel from '../models/FeedbackSubmissionModel';
import { FeedbackSubmission } from '../types/FeedbackSubmission';
import { sendEmail, replacePlaceholders } from '../controllers/EmailController'
import EmailTemplateModel from '../models/FeedbackEmailTempModel';

export const createFeedback = async (req: Request, res: Response): Promise<void> => {

  const {
    user_id,
    cycle_id,
    assessment_for,
    projects,
    core_skills,
    innovation,
    team_dynamics,
    org_impact,
    aggregate,
    comments,
    status,
    is_normalized,
    normalization_reason_id,
    submitted_on,
  } = req.body;

  try {

    const feedbackData: FeedbackSubmission = {
      uid: user_id,
      cycle_id: cycle_id,
      assessment_for: assessment_for,
      projects: projects,
      core_skills: core_skills,
      innovation: innovation,
      team_dynamics: team_dynamics,
      org_impact: org_impact,
      aggregate: aggregate,
      comments: comments,
      status: status,
      is_normalized: is_normalized,
      normalization_reason_id: normalization_reason_id,
      submitted_on: submitted_on
    };

    FeedbackModel.createFeedback(feedbackData, (err, result) => {
      if (err) {
        console.error('DB Insert Error:', err);
        res.status(500).json({ error: 'Failed to save Feedback info.' });
      }
      res.status(201).json({
        message: 'Feedback saved successfully.',
        file: {
          id: result.insertId,
          ...feedbackData,
        },
      });
    });

  } catch (error) {
    console.error('Error creating Feedback:', error);
    res.status(500).json({ error: 'Failed to create Feedback.' });
  }
}

/**
 * Fetch feedback
 * @param req
 * @param res
 */
export const fetchFeedback = async (req: Request, res: Response): Promise<void> => {
  const { month, year } = req.params;
  FeedbackModel.fetchFeedback(month, year, (err, results) => {
    if (err) {
      console.error('DB Insert Error:', err);
      res.status(500).json({ error: 'Failed to retrieve Feedback.' });
    }
    res.json(results);
  });
}

/**
 * Fetch All feedback based on the cycle_id
 * @param req
 * @param res
 */
export const fetchAllFeedback = async (req: Request, res: Response): Promise<void> => {
  const { cycle_id } = req.params;
  const { status } = req.params || null;
  const { manager_uid } = req.params || null;

  FeedbackModel.fetchAllFeedback(Number(cycle_id), Number(status), Number(manager_uid), (err, results) => {
    if (err) {
      console.error('DB Insert Error:', err);
      res.status(500).json({ error: 'Failed to retrieve Feedback.' });
    }
    res.json(results);
  });
}

/**
 * Update feedback based on the feedback_id
 * @param req
 * @param res
 */
export const updateFeedbackNormalization = async (req: Request, res: Response): Promise<void> => {
  const { feedback_id } = req.params;
  const { normalization_reason_id, hr_status, user_id, normalized_score, cycle_id } = req.body;

  const normalizedData: any = {
    uid: user_id,
    cycle_id: cycle_id,
    hr_status: hr_status,
    is_normalized: true, // Assuming this is normalized data, so set to true
    normalization_reason_id: normalization_reason_id,
    normalized_score: normalized_score // Assuming normalized_score maps to aggregate
    // submitted_on: new Date() // Current timestamp
  };

  FeedbackModel.updateFeedbackNormalization(normalizedData, (err, results) => {
    if (err) {
      console.error('DB Insert Error:', err);
      res.status(500).json({ error: 'Failed to update normalized Feedback.' });
    }
    res.json(results);
  });
}

// fetch all the roles with employee count for the cycle_id
export const fetchFeedbackRoles = async (req: Request, res: Response): Promise<void> => {
  const { cycle_id } = req.params;
  FeedbackModel.fetchFeedbackRoles(Number (cycle_id), (err, results) => {
    if (err) {
      console.error('DB Insert Error:', err);
      res.status(500).json({ error: 'Failed to retrieve Feedback.' });
    }
    res.json(results);
  });
}

/**
 * Adds new keys with '_value' suffix based on the mapping parameters.
 *
 * @param ratingsObj Object with rating keys and numeric values
 * @param mapping Array of objects with `value` and `label` keys
 * @returns New object with additional *_value keys mapped to labels
 */
export const mapRatingsWithLabels = (
  ratingsObj: Record<string, number>,
  mapping: Array<{ value: string, label: string }>
): Record<string, any> => {
  const result: Record<string, any> = { ...ratingsObj };

  // Loop through the ratingsObj to check each key
  for (const [key, val] of Object.entries(ratingsObj)) {
    // Check if the value is numeric and exists in the mapping
    if (typeof val === 'number') {
      const mapped = mapping.find(m => m.value === val.toString());
      if (mapped) {
        // Add the new key with '_value' suffix if a match is found
        result[`${key}_value`] = mapped.label;
      }
    }
  }

  return result;
};

// release employee feedback
export const releaseEmpoyeeFeedback = async (req: Request, res: Response): Promise<void> => {
  const { cycle_id, cycle_name, selected_department_ids } = req.body;

  const releaseData: any = {
    cycle_id: cycle_id,
    selected_department_ids: selected_department_ids
  };

  // Currently we'll release feedback for all employees for the selected cycle_id
  FeedbackModel.fetchAllFeedback(Number(cycle_id), null, null, async (err, FeedbackResults) => {
    if (err) {
      console.error('DB Fetch Error:', err);
      return res.status(500).json({ error: 'Failed to retrieve Feedback.' });
    }

    const template_id = 4; // for Release Notification
    var emailTemplateContent  = null;
    var emailTemplateSubject =  null;
    // fetch the email template for Release Notification
    await EmailTemplateModel.getEmailTemplateById(template_id, (err, EmailTempResult) => {
      if (err) {
        console.error('DB Fetch Error:', err);
        return res.status(500).json({ error: 'Failed to retrieve email template.' });
      }

      if (!EmailTempResult) {
        return res.status(500).json({ error: 'Failed to retrieve email template.' });
      }

      // res.json(result);
      // prepare a mail subject and body
      emailTemplateContent = EmailTempResult[0].email_content;
      emailTemplateSubject = EmailTempResult[0].template_subject;

      // Rating mapping
      const ratingMap = [
        { value: "1", label: "1 - Needs Training/Poor" },
        { value: "2", label: "2 - Average" },
        { value: "3", label: "3 - Meets Expectation" },
        { value: "4", label: "4 - Exceeds Expectation" },
        { value: "5", label: "5 - Outstanding" }
      ];

      // Loop through each result and send an email
      for (const feedbackData of FeedbackResults) {
        try {

          const feedback = mapRatingsWithLabels(feedbackData, ratingMap);

          // Prepare email data for each feedback
          const emailData = {
            to: feedback.email, // Assuming you have an email field in your feedback results
            subject: emailTemplateSubject.replace("{{cycle_name}}", cycle_name),
            html: replacePlaceholders(emailTemplateContent, feedback),
          };

          // Await the sendEmail function to send the email for the current feedback
          sendEmail(req, res, emailData);

        } catch (emailError) {
          console.error('Email Error for employee ID', feedbackData.employee_id, emailError);
          // Continue with the next feedback even if an email fails
          continue;
        }
      }

      // After emails are sent, release the employee feedback in the database
      FeedbackModel.releaseEmpoyeeFeedback(releaseData, (err, results) => {
        if (err) {
          console.error('DB Insert Error:', err);
          return res.status(500).json({ error: 'Failed to release Feedback.' });
        }

        res.json({ success: true, message: 'Feedback released and emails sent successfully!' });
      });

    });



  });
};


