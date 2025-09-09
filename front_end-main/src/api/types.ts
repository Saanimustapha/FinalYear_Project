// API Response Types
export interface User {
  _id: string;
  staff_id: string;
  first_name: string;
  last_name: string;
  department: string;
  email: string;
  university: string;
  role: string;
  full_name?: string; // For lecturers endpoint
}

export interface Course {
  _id: string;
  code: string;
  title: string;
  year_level: number;
  description: string;
  credits: string; // Backend returns string
  active: boolean;
}

export interface Schedule {
  _id: string;
  course_id: string;
  lecturer_id: string;
  course_title: string;
  schedule: DaySchedule[];
  venue: string;
  semester: string;
  year: number;
}

export interface DaySchedule {
  day: string;
  start_time: string;
  end_time: string;
}

export interface ActivityLog {
  user_id: string;
  user_name: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface Student {
  student_id: string;
  name: string;
  level?: string;
}

export interface ClassList {
  class: string;
  students: Student[];
}

export interface LecturerCourseRegistration {
  _id: string;
  lecturer_id: string;
  course_id: string;
  semester: string;
  year: number;
  students: Student[];
}

export interface CourseRegistrationPairing {
  course_id?: string;
  course_title: string;
  lecturer_name: string;
  semester: string;
  year: number | string;
}

export interface EngagementData {
  student_id: string;
  engagement_score: number;
  attention_score: number;
  emotion: string;
  timestamp: string;
}

// Request Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  staff_id: string;
  first_name: string;
  last_name: string;
  department: string;
  email: string;
  university: string;
  password: string;
}

export interface EmailVerificationRequest {
  email: string;
  code: number;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface CourseCreateRequest {
  code: string;
  title: string;
  year_level: number;
  description: string;
  credits: string; // Backend expects string
}

export interface CourseUpdateRequest {
  title?: string;
  year_level?: number;
  description?: string;
  credits?: string; // Backend expects string
  completed?: boolean;
}

export interface AssignmentRequest {
  lecturer_id: string;
  course_id: string;
  semester: string;
  year: number;
}

export interface ScheduleCreateRequest {
  course_id: string;
  lecturer_id: string;
  schedule: DaySchedule[];
  venue: string;
  semester: string;
  year: number;
}

export interface CourseStudentUpdateRequest {
  students: Student[];
}

// Response Types
export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface ApiResponse<T> {
  message?: string;
  data?: T;
  courses?: T;
  schedules?: T;
  lecturers?: T;
  students?: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}
