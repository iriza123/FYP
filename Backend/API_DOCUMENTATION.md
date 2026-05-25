# LabLink API Documentation

## Base URL
```
http://localhost:8080/api
```

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer {your_jwt_token}
```

---

## Authentication Endpoints

### 1. Register User
**POST** `/auth/register`

**Request Body:**
```json
{
  "email": "patient@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+250788123456",
  "role": "PATIENT"
}
```

**Roles:** `PATIENT`, `LAB_TECHNICIAN`, `LAB_ADMIN`, `HEALTHCARE_PROVIDER`, `SYSTEM_ADMIN`

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "type": "Bearer",
    "userId": 1,
    "email": "patient@example.com",
    "role": "PATIENT",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

### 2. Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "patient@example.com",
  "password": "SecurePass123"
}
```

**Response:** Same as registration

### 3. Verify Email
**GET** `/auth/verify?token={verification_token}`

**Response:**
```json
{
  "success": true,
  "message": "Email verified successfully",
  "data": null
}
```

### 4. Forgot Password
**POST** `/auth/forgot-password?email={email}`

**Response:**
```json
{
  "success": true,
  "message": "Password reset email sent",
  "data": null
}
```

### 5. Reset Password
**POST** `/auth/reset-password?token={reset_token}&newPassword={new_password}`

**Response:**
```json
{
  "success": true,
  "message": "Password reset successful",
  "data": null
}
```

---

## Patient Endpoints
**Required Role:** `PATIENT`

### 1. Get Patient Profile
**GET** `/patient/profile/{userId}`

**Response:**
```json
{
  "success": true,
  "message": "Profile retrieved",
  "data": {
    "id": 1,
    "patientNumber": "PAT1234567890",
    "firstName": "John",
    "lastName": "Doe",
    "email": "patient@example.com",
    "phoneNumber": "+250788123456",
    "dateOfBirth": "1990-01-15",
    "gender": "MALE",
    "address": "KG 123 St",
    "city": "Kigali",
    "country": "Rwanda",
    "medicalHistory": "No significant history",
    "allergies": "Penicillin",
    "insuranceProvider": "RAMA",
    "insuranceNumber": "INS123456",
    "emergencyContactName": "Jane Doe",
    "emergencyContactPhone": "+250788654321",
    "emergencyContactRelation": "Spouse"
  }
}
```

### 2. Update Patient Profile
**PUT** `/patient/profile/{patientId}`

**Request Body:**
```json
{
  "dateOfBirth": "1990-01-15",
  "gender": "MALE",
  "address": "KG 123 St",
  "city": "Kigali",
  "country": "Rwanda",
  "medicalHistory": "Updated medical history",
  "allergies": "Penicillin, Peanuts",
  "insuranceProvider": "RAMA",
  "insuranceNumber": "INS123456",
  "emergencyContactName": "Jane Doe",
  "emergencyContactPhone": "+250788654321",
  "emergencyContactRelation": "Spouse"
}
```

### 3. Get Patient Test Orders
**GET** `/patient/test-orders/{patientId}`

**Response:**
```json
{
  "success": true,
  "message": "Test orders retrieved",
  "data": [
    {
      "id": 1,
      "orderNumber": "ORD1234567890",
      "patientId": 1,
      "patientName": "John Doe",
      "assignedTechnicianId": 2,
      "technicianName": "Dr. Smith",
      "testType": "BLOOD_TEST",
      "status": "COMPLETED",
      "priority": "NORMAL",
      "notes": "Fasting required",
      "scheduledDate": "2024-02-15T09:00:00",
      "completedDate": "2024-02-15T10:30:00",
      "createdAt": "2024-02-10T14:20:00"
    }
  ]
}
```

### 4. Get Patient Test Results
**GET** `/patient/test-results/{patientId}`

**Response:**
```json
{
  "success": true,
  "message": "Test results retrieved",
  "data": [
    {
      "id": 1,
      "testOrderId": 1,
      "orderNumber": "ORD1234567890",
      "testName": "Complete Blood Count",
      "result": "WBC: 7.5, RBC: 5.2, Hemoglobin: 14.5",
      "interpretation": "All values within normal range",
      "referenceRange": "WBC: 4-11, RBC: 4.5-5.5, Hb: 13-17",
      "unit": "10^9/L",
      "resultStatus": "NORMAL",
      "fileName": "result_12345.pdf",
      "isApproved": true,
      "approvedAt": "2024-02-15T11:00:00",
      "createdAt": "2024-02-15T10:45:00"
    }
  ]
}
```

### 5. Get Notifications
**GET** `/patient/notifications/{userId}`

**Response:**
```json
{
  "success": true,
  "message": "Notifications retrieved",
  "data": [
    {
      "id": 1,
      "title": "Test Results Available",
      "message": "Your test results for order ORD1234567890 are now available.",
      "type": "RESULT_AVAILABLE",
      "channel": "ALL",
      "isRead": false,
      "isSent": true,
      "sentAt": "2024-02-15T11:00:00",
      "createdAt": "2024-02-15T11:00:00"
    }
  ]
}
```

### 6. Mark Notification as Read
**PUT** `/patient/notifications/{notificationId}/read`

---

## Laboratory Endpoints
**Required Role:** `LAB_TECHNICIAN` or `LAB_ADMIN`

### 1. Create Test Order
**POST** `/lab/test-orders`

**Request Body:**
```json
{
  "patientId": 1,
  "testType": "BLOOD_TEST",
  "priority": "NORMAL",
  "notes": "Fasting required",
  "scheduledDate": "2024-02-20T09:00:00"
}
```

**Test Types:** `BLOOD_TEST`, `URINE_TEST`, `XRAY`, `CT_SCAN`, `MRI`, `ULTRASOUND`, `ECG`, `BIOPSY`, `CULTURE`, `OTHER`

**Priorities:** `LOW`, `NORMAL`, `HIGH`, `URGENT`

### 2. Get Technician Orders
**GET** `/lab/test-orders/technician/{technicianId}`

### 3. Assign Technician
**PUT** `/lab/test-orders/{orderId}/assign/{technicianId}`

### 4. Update Order Status
**PUT** `/lab/test-orders/{orderId}/status?status={status}`

**Statuses:** `PENDING`, `SCHEDULED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `REJECTED`

### 5. Upload Test Result
**POST** `/lab/test-results/{testOrderId}`

**Content-Type:** `multipart/form-data`

**Form Data:**
- `data` (JSON):
```json
{
  "testName": "Complete Blood Count",
  "result": "WBC: 7.5, RBC: 5.2",
  "interpretation": "Normal values",
  "referenceRange": "WBC: 4-11, RBC: 4.5-5.5",
  "unit": "10^9/L",
  "resultStatus": "NORMAL"
}
```
- `file` (File): PDF, image, or CSV file

### 6. Approve Test Result
**PUT** `/lab/test-results/{resultId}/approve/{approverId}`

### 7. Get Order Results
**GET** `/lab/test-results/order/{testOrderId}`

---

## Admin Endpoints
**Required Role:** `SYSTEM_ADMIN`

### 1. Get All Patients
**GET** `/admin/patients`

### 2. Get All Audit Logs
**GET** `/admin/audit-logs`

**Response:**
```json
{
  "success": true,
  "message": "Audit logs retrieved",
  "data": [
    {
      "id": 1,
      "action": "LOGIN",
      "entityType": "User",
      "entityId": 1,
      "details": "User logged in",
      "ipAddress": "192.168.1.1",
      "userAgent": "Mozilla/5.0...",
      "timestamp": "2024-02-15T08:00:00"
    }
  ]
}
```

### 3. Get User Audit Logs
**GET** `/admin/audit-logs/user/{userId}`

### 4. Get Audit Logs by Date Range
**GET** `/admin/audit-logs/date-range?start={start_datetime}&end={end_datetime}`

**Example:**
```
/admin/audit-logs/date-range?start=2024-02-01T00:00:00&end=2024-02-28T23:59:59
```

---

## Error Responses

### Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "data": null
}
```

### Authentication Error
```json
{
  "success": false,
  "message": "Invalid email or password",
  "data": null
}
```

### Authorization Error
```json
{
  "success": false,
  "message": "Access denied",
  "data": null
}
```

### Resource Not Found
```json
{
  "success": false,
  "message": "Patient not found",
  "data": null
}
```

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@example.com",
    "password": "SecurePass123",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "+250788123456",
    "role": "PATIENT"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@example.com",
    "password": "SecurePass123"
  }'
```

### Get Profile (with token)
```bash
curl -X GET http://localhost:8080/api/patient/profile/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Postman Collection
Import the following into Postman for easy testing:

1. Create environment variables:
   - `base_url`: http://localhost:8080/api
   - `token`: (will be set after login)

2. Set Authorization header globally:
   - Type: Bearer Token
   - Token: {{token}}

3. After login, save the token to environment variable for subsequent requests.
