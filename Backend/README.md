# LabLink Backend - Laboratory Results Management System

## Overview
LabLink is a comprehensive web-based laboratory results management system built with Spring Boot. It enables secure access to laboratory test results, streamlines laboratory operations, and enhances communication between laboratories and patients.

## Technology Stack
- **Java 17** - Programming language
- **Spring Boot 3.5.11** - Backend framework
- **Spring Security** - Authentication & authorization
- **JWT** - Token-based authentication
- **Spring Data JPA** - Data persistence
- **PostgreSQL** - Database
- **Flyway** - Database migrations
- **Maven** - Build tool
- **Lombok** - Code generation

## Features

### 1. User Management
- User registration with email verification
- Role-based access control (Patient, Lab Technician, Lab Admin, Healthcare Provider, System Admin)
- JWT-based authentication
- Password reset functionality
- Multi-factor authentication support

### 2. Patient Management
- Patient profile management
- Medical history tracking
- Insurance information
- Emergency contact management
- Allergy tracking

### 3. Laboratory Operations
- Test order management
- Test result upload and management
- Technician assignment
- Result approval workflow
- File attachment support

### 4. Notifications
- Email notifications
- In-app notifications
- Result availability alerts
- Appointment reminders
- Test scheduling notifications

### 5. Security & Audit
- Complete audit trail
- Access logging
- HIPAA/GDPR compliance features
- Encrypted data storage
- Session management

### 6. Reporting
- Patient test history
- Laboratory performance metrics
- Audit reports
- Custom date range queries

## Prerequisites
- Java 17 or higher
- PostgreSQL 12 or higher
- Maven 3.6 or higher

## Setup Instructions

### 1. Database Setup
```sql
CREATE DATABASE lablink_db;
CREATE USER postgres WITH PASSWORD 'postgres';
GRANT ALL PRIVILEGES ON DATABASE lablink_db TO postgres;
```

### 2. Configuration
Update `src/main/resources/application.properties`:
```properties
# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/lablink_db
spring.datasource.username=postgres
spring.datasource.password=your_password

# JWT Secret (change in production)
jwt.secret=your_secure_secret_key_here

# Email Configuration
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

### 3. Build and Run
```bash
# Build the project
mvn clean install

# Run the application
mvn spring-boot:run
```

The application will start on `http://localhost:8080`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/verify?token={token}` - Verify email
- `POST /api/auth/forgot-password?email={email}` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Patient Endpoints
- `GET /api/patient/profile/{userId}` - Get patient profile
- `PUT /api/patient/profile/{id}` - Update patient profile
- `GET /api/patient/test-orders/{patientId}` - Get patient test orders
- `GET /api/patient/test-results/{patientId}` - Get patient test results
- `GET /api/patient/notifications/{userId}` - Get notifications
- `PUT /api/patient/notifications/{id}/read` - Mark notification as read

### Laboratory Endpoints
- `POST /api/lab/test-orders` - Create test order
- `GET /api/lab/test-orders/technician/{id}` - Get technician orders
- `PUT /api/lab/test-orders/{orderId}/assign/{technicianId}` - Assign technician
- `PUT /api/lab/test-orders/{orderId}/status` - Update order status
- `POST /api/lab/test-results/{testOrderId}` - Upload test result
- `PUT /api/lab/test-results/{resultId}/approve/{approverId}` - Approve result

### Admin Endpoints
- `GET /api/admin/patients` - Get all patients
- `GET /api/admin/audit-logs` - Get all audit logs
- `GET /api/admin/audit-logs/user/{userId}` - Get user audit logs
- `GET /api/admin/audit-logs/date-range` - Get logs by date range

## Database Schema

### Core Tables
- `users` - User accounts and authentication
- `patients` - Patient profiles and medical information
- `lab_staff` - Laboratory staff information
- `test_orders` - Test order management
- `test_results` - Test results and files
- `notifications` - User notifications
- `appointments` - Appointment scheduling
- `audit_logs` - System audit trail

## Security

### Authentication
- JWT tokens with configurable expiration
- Refresh token support
- Password encryption using BCrypt
- Email verification required

### Authorization
- Role-based access control
- Method-level security
- Resource-level permissions

### Data Protection
- HTTPS recommended for production
- Encrypted password storage
- Secure file upload handling
- SQL injection prevention

## File Upload
Test results can include file attachments:
- Supported formats: PDF, images, CSV
- Max file size: 10MB
- Files stored in `./uploads/results/`

## Email Configuration
For Gmail, use App Passwords:
1. Enable 2-factor authentication
2. Generate App Password
3. Use App Password in configuration

## Development

### Running Tests
```bash
mvn test
```

### Database Migrations
Flyway migrations are in `src/main/resources/db/migration/`
- Migrations run automatically on startup
- Version format: `V{number}__{description}.sql`

### Adding New Features
1. Create entity in `model` package
2. Create repository in `repository` package
3. Create service in `service` package
4. Create controller in `controller` package
5. Add migration script
6. Update documentation

## Production Deployment

### Environment Variables
```bash
export DB_URL=jdbc:postgresql://prod-host:5432/lablink_db
export DB_USERNAME=prod_user
export DB_PASSWORD=secure_password
export JWT_SECRET=very_secure_secret_key
export MAIL_USERNAME=noreply@lablink.com
export MAIL_PASSWORD=secure_mail_password
```

### Build for Production
```bash
mvn clean package -DskipTests
java -jar target/lablinkBackend-0.0.1-SNAPSHOT.jar
```

### Recommendations
- Use environment-specific configuration
- Enable HTTPS
- Configure proper CORS origins
- Set up database backups
- Monitor audit logs
- Implement rate limiting
- Use production-grade mail service

## Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check database credentials
- Ensure database exists

### Email Not Sending
- Verify SMTP configuration
- Check firewall settings
- Use App Password for Gmail

### JWT Token Issues
- Verify secret key is set
- Check token expiration settings
- Ensure system time is correct

## Contributing
This is an academic project for AUCA by Iriza Lindah (Registration: 26248)

## License
Educational use only

## Contact
- Student: Iriza Lindah
- Institution: Adventist University of Central Africa (AUCA)
- Partner: TechQuest Ltd, Kigali, Rwanda
