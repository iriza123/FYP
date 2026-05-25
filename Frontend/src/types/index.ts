export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: UserRole;
}

export type UserRole = 'PATIENT' | 'LAB_TECHNICIAN' | 'LAB_ADMIN' | 'HEALTHCARE_PROVIDER' | 'SYSTEM_ADMIN';

export interface AuthResponse {
  token: string;
  refreshToken: string;
  type: string;
  userId: number;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Patient {
  id: number;
  patientNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  address?: string;
  city?: string;
  country?: string;
  medicalHistory?: string;
  allergies?: string;
  insuranceProvider?: string;
  insuranceNumber?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
}

export interface TestOrder {
  id: number;
  orderNumber: string;
  patientId: number;
  patientName: string;
  assignedTechnicianId?: number;
  technicianName?: string;
  testType: TestType;
  status: TestStatus;
  priority: Priority;
  notes?: string;
  scheduledDate?: string;
  completedDate?: string;
  createdAt: string;
}

export type TestType = 'BLOOD_TEST' | 'URINE_TEST' | 'XRAY' | 'CT_SCAN' | 'MRI' | 'ULTRASOUND' | 'ECG' | 'BIOPSY' | 'CULTURE' | 'OTHER';
export type TestStatus = 'PENDING' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'REJECTED';
export type Priority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface TestResult {
  id: number;
  testOrderId: number;
  orderNumber: string;
  testName: string;
  result: string;
  interpretation?: string;
  referenceRange?: string;
  unit?: string;
  resultStatus: 'NORMAL' | 'ABNORMAL' | 'CRITICAL';
  fileName?: string;
  isApproved: boolean;
  approvedAt?: string;
  createdAt: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'RESULT_AVAILABLE' | 'APPOINTMENT_REMINDER' | 'SYSTEM_ALERT';
  channel: 'EMAIL' | 'SMS' | 'IN_APP' | 'ALL';
  isRead: boolean;
  isSent: boolean;
  sentAt?: string;
  createdAt: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}
