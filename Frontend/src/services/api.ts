import axios from 'axios';
import type { ApiResponse, AuthResponse, LoginRequest, RegisterRequest, Patient, TestOrder, TestResult, Notification } from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (data: RegisterRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register', data),
  
  login: (data: LoginRequest) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', data),
  
  verifyEmail: (token: string) =>
    api.get<ApiResponse<null>>(`/auth/verify?token=${token}`),
  
  forgotPassword: (email: string) =>
    api.post<ApiResponse<null>>(`/auth/forgot-password?email=${email}`),
  
  resetPassword: (token: string, newPassword: string) =>
    api.post<ApiResponse<null>>(`/auth/reset-password?token=${token}&newPassword=${newPassword}`),

  changePassword: (email: string, currentPassword: string, newPassword: string) =>
    api.post<ApiResponse<null>>(`/auth/change-password?email=${encodeURIComponent(email)}&currentPassword=${encodeURIComponent(currentPassword)}&newPassword=${encodeURIComponent(newPassword)}`),
};

// Patient API
export const patientAPI = {
  getProfile: (userId: number) =>
    api.get<ApiResponse<Patient>>(`/patient/profile/${userId}`),
  
  updateProfile: (patientId: number, data: Partial<Patient>) =>
    api.put<ApiResponse<Patient>>(`/patient/profile/${patientId}`, data),
  
  getTestOrders: (patientId: number) =>
    api.get<ApiResponse<TestOrder[]>>(`/patient/test-orders/${patientId}`),
  
  getTestResults: (patientId: number) =>
    api.get<ApiResponse<TestResult[]>>(`/patient/test-results/${patientId}`),
  
  getNotifications: (userId: number) =>
    api.get<ApiResponse<Notification[]>>(`/patient/notifications/${userId}`),
  
  markNotificationRead: (notificationId: number) =>
    api.put<ApiResponse<null>>(`/patient/notifications/${notificationId}/read`),
};

// Lab API
export const labAPI = {
  createTestOrder: (data: {
    patientId: number;
    testType: string;
    priority: string;
    notes?: string;
    scheduledDate?: string;
  }) =>
    api.post<ApiResponse<TestOrder>>('/lab/test-orders', data),
  
  getTechnicianOrders: (technicianId: number) =>
    api.get<ApiResponse<TestOrder[]>>(`/lab/test-orders/technician/${technicianId}`),
  
  assignTechnician: (orderId: number, technicianId: number) =>
    api.put<ApiResponse<TestOrder>>(`/lab/test-orders/${orderId}/assign/${technicianId}`),
  
  updateOrderStatus: (orderId: number, status: string) =>
    api.put<ApiResponse<TestOrder>>(`/lab/test-orders/${orderId}/status?status=${status}`),
  
  uploadTestResult: (testOrderId: number, data: FormData) =>
    api.post<ApiResponse<TestResult>>(`/lab/test-results/${testOrderId}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  
  approveTestResult: (resultId: number, approverId: number) =>
    api.put<ApiResponse<TestResult>>(`/lab/test-results/${resultId}/approve/${approverId}`),
  
  getOrderResults: (testOrderId: number) =>
    api.get<ApiResponse<TestResult[]>>(`/lab/test-results/order/${testOrderId}`),
};

// Admin API
export const adminAPI = {
  getDashboardStats: () =>
    api.get<ApiResponse<any>>('/admin/stats'),

  getAllPatients: () =>
    api.get<ApiResponse<any[]>>('/admin/patients'),

  getPatient: (patientId: number) =>
    api.get<ApiResponse<any>>(`/admin/patients/${patientId}`),

  editPatient: (patientId: number, data: any) =>
    api.put<ApiResponse<any>>(`/admin/patients/${patientId}`, data),

  deletePatient: (patientId: number) =>
    api.delete<ApiResponse<null>>(`/admin/patients/${patientId}`),

  verifyPatient: (patientId: number) =>
    api.put<ApiResponse<null>>(`/admin/patients/${patientId}/verify`),

  getPatientTestHistory: (patientId: number) =>
    api.get<ApiResponse<any[]>>(`/admin/patients/${patientId}/test-history`),

  // Lab Results Management
  getAllLabResults: () =>
    api.get<ApiResponse<any[]>>('/admin/lab-results'),

  approveLabResult: (resultId: number, approverId: number) =>
    api.put<ApiResponse<any>>(`/admin/lab-results/${resultId}/approve?approverId=${approverId}`),

  rejectLabResult: (resultId: number, rejectorId: number, reason: string) =>
    api.put<ApiResponse<any>>(`/admin/lab-results/${resultId}/reject?rejectorId=${rejectorId}&reason=${encodeURIComponent(reason)}`),

  getAllTestOrders: () =>
    api.get<ApiResponse<any[]>>('/admin/test-orders'),

  assignTechnicianToOrder: (orderId: number, technicianId: number) =>
    api.put<ApiResponse<any>>(`/admin/test-orders/${orderId}/assign/${technicianId}`),

  updateTestOrderStatus: (orderId: number, status: string) =>
    api.put<ApiResponse<any>>(`/admin/test-orders/${orderId}/status?status=${status}`),

  // Appointment Management
  getAllAppointments: () =>
    api.get<ApiResponse<any[]>>('/admin/appointments'),

  updateAppointmentStatus: (id: number, status: string) =>
    api.put<ApiResponse<null>>(`/admin/appointments/${id}/status?status=${status}`),

  rescheduleAppointment: (id: number, newDate: string) =>
    api.put<ApiResponse<null>>(`/admin/appointments/${id}/reschedule?newDate=${encodeURIComponent(newDate)}`),

  // Notification Management
  getAllNotifications: () =>
    api.get<ApiResponse<any[]>>('/admin/notifications'),

  sendNotification: (userId: number, title: string, message: string, type: string) =>
    api.post<ApiResponse<null>>(`/admin/notifications/send?userId=${userId}&title=${encodeURIComponent(title)}&message=${encodeURIComponent(message)}&type=${type}`),

  broadcastNotification: (title: string, message: string, type: string, targetRole: string) =>
    api.post<ApiResponse<null>>(`/admin/notifications/broadcast?title=${encodeURIComponent(title)}&message=${encodeURIComponent(message)}&type=${type}&targetRole=${targetRole}`),

  getAllUsers: () =>
    api.get<ApiResponse<any[]>>('/admin/users'),

  editUser: (userId: number, data: { firstName?: string; lastName?: string; phoneNumber?: string; role?: string }) =>
    api.put<ApiResponse<any>>(`/admin/users/${userId}`, data),

  deleteUser: (userId: number) =>
    api.delete<ApiResponse<null>>(`/admin/users/${userId}`),

  setUserStatus: (userId: number, active: boolean) =>
    api.put<ApiResponse<null>>(`/admin/users/${userId}/status?active=${active}`),

  adminResetPassword: (userId: number, newPassword: string) =>
    api.put<ApiResponse<null>>(`/admin/users/${userId}/reset-password?newPassword=${encodeURIComponent(newPassword)}`),

  getAllAuditLogs: () =>
    api.get<ApiResponse<any[]>>('/admin/audit-logs'),

  getUserAuditLogs: (userId: number) =>
    api.get<ApiResponse<any[]>>(`/admin/audit-logs/user/${userId}`),

  getAuditLogsByDateRange: (start: string, end: string) =>
    api.get<ApiResponse<any[]>>(`/admin/audit-logs/date-range?start=${start}&end=${end}`),
};

export default api;
