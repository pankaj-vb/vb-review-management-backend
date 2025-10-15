export interface FeedbackCycle {
  cycle_id?: number;
  cycle_name: string;
  cycle_type_id?: number;
  description?: string;
  timeline_setup_launch_days: number;
  timeline_feedback_collection_days: number;
  timeline_normalization_days: number;
  timeline_release_days: number;
  timeline_start: Date | string;
  timeline_end: Date | string;
  is_automated: boolean;
  reminders_1?: number;
  reminders_2?: number;
  reminders_3?: number;
  is_escalation: boolean;
  escalation_overdue_days?: number;
  created_on?: Date | string;
  department_ids?: number []
}

