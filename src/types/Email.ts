export interface EmailRequest {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export interface ApiResponse {
  success: boolean;
  message: string;
}
