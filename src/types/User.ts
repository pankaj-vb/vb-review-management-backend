export interface User {
  uid?: number;
  employee_id: string;
  email: string;
  password?: string;
  grade: string;
  department_id: number;
  manager_uid: number;
  avatar?: string;
  reporting_since_date: Date;
  reporting_till_date: Date;
  name: string;
  status: number;
  joining_date: Date;
  dob: Date;
  created_on?: Date;
  roles?: number[];
}
