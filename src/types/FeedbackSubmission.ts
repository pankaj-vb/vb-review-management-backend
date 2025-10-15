export interface FeedbackSubmission {
  uid: string; // Unique user ID or assessment ID
  cycle_id: number;
  assessment_for: Date; // Date used to calculate the relevant month
  projects: number; // Numeric score or value
  core_skills: number;
  innovation: number;
  team_dynamics: number;
  org_impact: number;
  aggregate: number; // Total/average of the above scores
  comments: string; // Optional text comments
  status: boolean; // Union type for status
  is_normalized: boolean; // Indicates if normalization has been applied
  normalization_reason_id?: number; // Optional explanation if normalized
  submitted_on?: Date; // When it was submitted (optional if still in Draft)
}
