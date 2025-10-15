export interface EmailTemplate {
  template_id?: number;
  template_name: string;
  template_type_id: number;
  template_subject: string;
  email_content: string;
  created_on: Date;
}
