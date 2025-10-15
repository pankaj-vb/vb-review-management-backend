export interface Meeting {
  meeting_id?: number;
  uid: string; // Unique meeting ID or record ID

  meeting_date: Date; // Date of the meeting
  time: string; // Time of day (e.g., "14:30" or "2:30 PM")
  duration: number; // Duration in minutes (e.g., 30)

  meeting_type_id: number;
  // You can replace or restrict these string literals as per your use case

  notes?: string; // Optional meeting notes

  is_rescheduled: boolean; // Whether the meeting was rescheduled
  reason_for_reschedule?: string; // Reason, if rescheduled

  status: number;
  // Extendable based on your workflow

  rating?: number; // Optional rating (e.g., 1–5 or 0–10 scale)
  scheduled_by?: number; // UID of the user who scheduled the meeting

  created_on?: Date; // Record creation timestamp
}
