import client from './client';
import {
  LoginRequest,
  RegisterRequest,
  EmailVerificationRequest,
  ChangePasswordRequest,
  CourseCreateRequest,
  CourseUpdateRequest,
  AssignmentRequest,
  ScheduleCreateRequest,
  CourseStudentUpdateRequest,
  AuthResponse,
  User,
  Course,
  Schedule,
  ActivityLog,
  ClassList,
  Student
} from './types';

// Authentication Services
export const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await client.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterRequest): Promise<{ message: string; id: string }> => {
    const response = await client.post('/auth/register', data);
    return response.data;
  },

  verifyEmail: async (data: EmailVerificationRequest): Promise<AuthResponse> => {
    const response = await client.post('/auth/verify-email', data);
    return response.data;
  },

  getProfile: async (): Promise<User> => {
    const response = await client.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (data: RegisterRequest): Promise<User> => {
    const response = await client.put('/auth/profile', data);
    return response.data;
  },

  changePassword: async (data: ChangePasswordRequest): Promise<{ message: string }> => {
    const response = await client.post('/auth/change-password', data);
    return response.data;
  },

  getAllUsers: async (): Promise<User[]> => {
    const response = await client.get('/auth/users');
    return response.data.users || [];
  },

  getAllLecturers: async (): Promise<User[]> => {
    const response = await client.get('/auth/lecturers');
    return response.data.lecturers || [];
  },

  resendVerificationCode: async (email: string): Promise<{ message: string }> => {
    const response = await client.post('/auth/resend-verification', { email });
    return response.data;
  },

  logout: async (): Promise<{ message: string }> => {
    // Optional: Call backend logout endpoint if it exists
    // const response = await client.post('/auth/logout');
    // return response.data;
    return { message: 'Logged out successfully' };
  }
};

// Admin Services
export const adminService = {
  promoteUser: async (userId: string): Promise<{ message: string }> => {
    const response = await client.put(`/admin/promote/${userId}`);
    return response.data;
  },

  demoteUser: async (userId: string): Promise<{ message: string }> => {
    const response = await client.put(`/admin/demote/${userId}`);
    return response.data;
  }
};

// Course Services
export const courseService = {
  createCourse: async (data: CourseCreateRequest): Promise<{ message: string }> => {
    const response = await client.post('/admin/courses/create', data);
    return response.data;
  },

  updateCourse: async (courseId: string, data: CourseUpdateRequest): Promise<{ message: string }> => {
    const response = await client.put(`/admin/courses/update/${courseId}`, data);
    return response.data;
  },

  deleteCourse: async (courseId: string): Promise<{ message: string }> => {
    const response = await client.delete(`/admin/courses/delete/${courseId}`);
    return response.data;
  },

  getActiveCourses: async (): Promise<Course[]> => {
    try {
      // Use the new general courses endpoint accessible to all users
      const response = await client.get('/courses/active');
      return response.data.courses || [];
    } catch (error: any) {
      // Handle the case where backend returns 500 for "no courses found"
      // This should ideally be fixed on the backend to return 200 with empty array
      if (error?.response?.status === 500 &&
          error?.response?.data?.detail?.includes('No active courses found')) {
        console.warn('Backend returned 500 for no courses found - treating as empty result');
        return [];
      }
      // Re-throw other errors
      throw error;
    }
  },

  getInactiveCourses: async (): Promise<Course[]> => {
    try {
      // Use the new general courses endpoint accessible to all users
      const response = await client.get('/courses/inactive');
      return response.data.courses || [];
    } catch (error: any) {
      // Handle the case where backend returns 500 for "no courses found"
      if (error?.response?.status === 500 &&
          error?.response?.data?.detail?.includes('No inactive courses found')) {
        console.warn('Backend returned 500 for no inactive courses found - treating as empty result');
        return [];
      }
      throw error;
    }
  },

  assignCourse: async (data: AssignmentRequest): Promise<{ message: string }> => {
    const response = await client.post('/admin/courses/assign', data);
    return response.data;
  },

  toggleCourseStatus: async (courseId: string): Promise<{ message: string; active: boolean }> => {
    const response = await client.put(`/admin/courses/toggle-status/${courseId}`);
    return response.data;
  }
};

// Lecturer Course Services
export const lecturerCourseService = {
  registerCourse: async (data: AssignmentRequest): Promise<{ message: string }> => {
    const response = await client.post('/lecturer/courses/register', data);
    return response.data;
  },

  updateCourseStudents: async (registrationId: string, data: CourseStudentUpdateRequest): Promise<{ message: string }> => {
    const response = await client.put(`/lecturer/courses/update-students/${registrationId}`, data);
    return response.data;
  },

  getLecturerCourses: async (): Promise<any[]> => {
    try {
      // Use the new general courses endpoint accessible to all users
      const response = await client.get('/courses/my-courses');
      console.log('getLecturerCourses API response:', response.data);
      return response.data.pairings || [];
    } catch (error: any) {
      // Handle the case where backend returns 500 for "no courses found"
      if (error?.response?.status === 500 &&
          (error?.response?.data?.detail?.includes('No courses found') ||
           error?.response?.data?.detail?.includes('No course registrations found'))) {
        console.warn('Backend returned 500 for no lecturer courses found - treating as empty result');
        return [];
      }
      throw error;
    }
  },

  getAllCourseRegistrations: async (): Promise<any[]> => {
    try {
      const response = await client.get('/lecturer/courses/course-registrations');
      return response.data.pairings || [];
    } catch (error: any) {
      // Handle the case where backend returns 500 for "no registrations found"
      if (error?.response?.status === 500 &&
          error?.response?.data?.detail?.includes('No course registrations found')) {
        console.warn('Backend returned 500 for no course registrations found - treating as empty result');
        return [];
      }
      throw error;
    }
  },

  completeCourse: async (courseId: string): Promise<{ message: string }> => {
    const response = await client.post(`/lecturer/courses/complete/${courseId}`);
    return response.data;
  },

  deregisterCourse: async (courseId: string): Promise<{ message: string }> => {
    const response = await client.delete(`/lecturer/courses/deregister/${courseId}`);
    return response.data;
  }
};

// Schedule Services
export const scheduleService = {
  createSchedule: async (data: ScheduleCreateRequest): Promise<{ message: string; schedule_id: string }> => {
    const response = await client.post('/schedules/create', data);
    return response.data;
  },

  getAllSchedules: async (): Promise<Schedule[]> => {
    try {
      const response = await client.get('/schedules/all');
      return response.data.schedules || [];
    } catch (error: any) {
      // Handle the case where backend returns 500 for "no schedules found"
      if (error?.response?.status === 500 &&
          error?.response?.data?.detail?.includes('No schedules found')) {
        console.warn('Backend returned 500 for no schedules found - treating as empty result');
        return [];
      }
      throw error;
    }
  },

  getMySchedules: async (lecturer_id: string): Promise<Schedule[]> => {
    try {
      const response = await client.get(`/schedules/lecturer/${lecturer_id}`);
      return response.data.schedules || [];
    } catch (error: any) {
      // Handle the case where backend returns 500 for "no schedules found"
      if (error?.response?.status === 500 &&
          error?.response?.data?.detail?.includes('No schedules found')) {
        console.warn('Backend returned 500 for no schedules found - treating as empty result');
        return [];
      }
      throw error;
    }
  },

  deleteSchedule: async (scheduleId: string): Promise<{ message: string }> => {
    const response = await client.delete(`/schedules/${scheduleId}`);
    return response.data;
  }
};

// Class List Services
export const classListService = {
  getClassListByCourse: async (courseCode: string): Promise<ClassList> => {
    const response = await client.get(`/classes/by-course/${courseCode}`);
    return response.data;
  },

  removeStudentFromCourse: async (courseCode: string, studentId: string): Promise<{ message: string }> => {
    const response = await client.delete(`/classes/${courseCode}/${studentId}`);
    return response.data;
  }
};

// Activity Log Services
export const activityLogService = {
  getActivityLogs: async (): Promise<ActivityLog[]> => {
    try {
      const response = await client.get('/activity-log/activity');
      return response.data || [];
    } catch (error: any) {
      // Handle the case where backend returns 500 for "no logs found"
      if (error?.response?.status === 500 &&
          error?.response?.data?.detail?.includes('No activity logs found')) {
        console.warn('Backend returned 500 for no activity logs found - treating as empty result');
        return [];
      }
      throw error;
    }
  }
};

// Onboarding Services
export const onboardingService = {
  uploadSingleStudent: async (formData: FormData): Promise<{ message: string }> => {
    const response = await client.post('/onboarding/upload/single', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  uploadBulkStudents: async (formData: FormData): Promise<{ message: string }> => {
    const response = await client.post('/onboarding/upload/bulk', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getOnboardedStudents: async (): Promise<Student[]> => {
    try {
      const response = await client.get('/onboarding/students');
      return response.data.students || [];
    } catch (error: any) {
      // Handle the case where backend returns 500 for "no students found"
      if (error?.response?.status === 500 &&
          error?.response?.data?.detail?.includes('No students found')) {
        console.warn('Backend returned 500 for no students found - treating as empty result');
        return [];
      }
      throw error;
    }
  }
};

// Engagement Analysis Services
export const engagementService = {
  predictEngagement: async (imageFile: File): Promise<any> => {
    const formData = new FormData();
    formData.append('file', imageFile);
    
    const response = await client.post('/api/predict', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }
};
