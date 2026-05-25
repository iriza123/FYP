# LabLink Backend - Project Structure

## Directory Overview

```
lablinkBackend/
├── src/
│   ├── main/
│   │   ├── java/com/example/lablinkBackend/
│   │   │   ├── config/              # Configuration classes
│   │   │   ├── controller/          # REST API controllers
│   │   │   ├── dto/                 # Data Transfer Objects
│   │   │   ├── exception/           # Exception handling
│   │   │   ├── model/               # JPA entities
│   │   │   ├── repository/          # Data access layer
│   │   │   ├── security/            # Security & JWT
│   │   │   ├── service/             # Business logic
│   │   │   └── LablinkBackendApplication.java
│   │   └── resources/
│   │       ├── db/migration/        # Flyway migrations
│   │       └── application.properties
│   └── test/                        # Test files
├── target/                          # Build output
├── uploads/                         # File uploads (created at runtime)
├── .gitignore
├── pom.xml                          # Maven configuration
├── README.md                        # Main documentation
├── API_DOCUMENTATION.md             # API reference
├── QUICK_START.md                   # Setup guide
└── PROJECT_STRUCTURE.md             # This file
```

## Package Details

### 1. Model Package (`model/`)
**Purpose:** JPA entities representing database tables

| File | Description |
|------|-------------|
| `User.java` | User accounts and authentication |
| `Patient.java` | Patient profiles and medical info |
| `LabStaff.java` | Laboratory staff information |
| `TestOrder.java` | Test order management |
| `TestResult.java` | Test results and files |
| `Notification.java` | User notifications |
| `Appointment.java` | Appointment scheduling |
| `AuditLog.java` | System audit trail |

**Key Features:**
- JPA annotations for ORM
- Lombok for boilerplate reduction
- Bidirectional relationships
- Enums for type safety

### 2. Repository Package (`repository/`)
**Purpose:** Data access layer using Spring Data JPA

| File | Description |
|------|-------------|
| `UserRepository.java` | User CRUD operations |
| `PatientRepository.java` | Patient data access |
| `LabStaffRepository.java` | Lab staff queries |
| `TestOrderRepository.java` | Test order queries |
| `TestResultRepository.java` | Test result access |
| `NotificationRepository.java` | Notification queries |
| `AppointmentRepository.java` | Appointment data |
| `AuditLogRepository.java` | Audit log queries |

**Key Features:**
- Extends JpaRepository
- Custom query methods
- Automatic implementation

### 3. Service Package (`service/`)
**Purpose:** Business logic and transaction management

| File | Description |
|------|-------------|
| `AuthService.java` | Authentication & registration |
| `PatientService.java` | Patient management |
| `TestOrderService.java` | Test order operations |
| `TestResultService.java` | Result management & file upload |
| `NotificationService.java` | Notification handling |
| `EmailService.java` | Email sending |
| `AuditService.java` | Audit logging |

**Key Features:**
- @Transactional for data consistency
- Business rule enforcement
- Service layer separation

### 4. Controller Package (`controller/`)
**Purpose:** REST API endpoints

| File | Description | Base Path |
|------|-------------|-----------|
| `AuthController.java` | Authentication endpoints | `/api/auth` |
| `PatientController.java` | Patient operations | `/api/patient` |
| `LabController.java` | Laboratory operations | `/api/lab` |
| `AdminController.java` | Admin operations | `/api/admin` |

**Key Features:**
- RESTful design
- Role-based access control
- Standardized responses
- Exception handling

### 5. DTO Package (`dto/`)
**Purpose:** Data transfer between layers

| File | Description |
|------|-------------|
| `ApiResponse.java` | Standard API response wrapper |
| `AuthRequest.java` | Login request |
| `AuthResponse.java` | Login/register response |
| `RegisterRequest.java` | Registration request |
| `PatientDTO.java` | Patient data transfer |
| `TestOrderDTO.java` | Test order data |
| `TestResultDTO.java` | Test result data |

**Key Features:**
- Validation annotations
- Separation from entities
- Clean API contracts

### 6. Security Package (`security/`)
**Purpose:** Authentication and authorization

| File | Description |
|------|-------------|
| `SecurityConfig.java` | Spring Security configuration |
| `JwtUtil.java` | JWT token generation/validation |
| `JwtAuthenticationFilter.java` | JWT filter for requests |
| `UserDetailsServiceImpl.java` | User loading for authentication |

**Key Features:**
- JWT-based authentication
- Role-based authorization
- Stateless sessions
- CORS configuration

### 7. Config Package (`config/`)
**Purpose:** Application configuration

| File | Description |
|------|-------------|
| `FileStorageConfig.java` | File upload directory setup |

**Key Features:**
- Automatic directory creation
- Configuration management

### 8. Exception Package (`exception/`)
**Purpose:** Global exception handling

| File | Description |
|------|-------------|
| `GlobalExceptionHandler.java` | Centralized exception handling |

**Key Features:**
- Consistent error responses
- Validation error handling
- Security exception handling

### 9. Database Migrations (`resources/db/migration/`)
**Purpose:** Version-controlled database schema

| File | Description |
|------|-------------|
| `V1__Create_Users_Table.sql` | Users table |
| `V2__Create_Patients_Table.sql` | Patients table |
| `V3__Create_Lab_Staff_Table.sql` | Lab staff table |
| `V4__Create_Test_Orders_Table.sql` | Test orders table |
| `V5__Create_Test_Results_Table.sql` | Test results table |
| `V6__Create_Notifications_Table.sql` | Notifications table |
| `V7__Create_Audit_Logs_Table.sql` | Audit logs table |
| `V8__Create_Appointments_Table.sql` | Appointments table |

**Key Features:**
- Flyway versioning
- Automatic execution
- Rollback support

## Configuration Files

### pom.xml
Maven project configuration with dependencies:
- Spring Boot starters (Web, Data JPA, Security, Mail)
- PostgreSQL driver
- JWT libraries
- Flyway
- Lombok
- iText (PDF generation)

### application.properties
Application configuration:
- Database connection
- JPA/Hibernate settings
- Flyway configuration
- JWT settings
- File upload limits
- Mail server settings
- Logging levels

## Data Flow

### 1. Request Flow
```
Client Request
    ↓
JwtAuthenticationFilter (validates token)
    ↓
SecurityConfig (checks permissions)
    ↓
Controller (handles request)
    ↓
Service (business logic)
    ↓
Repository (data access)
    ↓
Database
```

### 2. Response Flow
```
Database
    ↓
Repository (returns entity)
    ↓
Service (converts to DTO)
    ↓
Controller (wraps in ApiResponse)
    ↓
GlobalExceptionHandler (if error)
    ↓
Client Response
```

## Key Design Patterns

### 1. Repository Pattern
- Abstracts data access
- Provides clean interface
- Enables testing

### 2. Service Layer Pattern
- Encapsulates business logic
- Manages transactions
- Coordinates operations

### 3. DTO Pattern
- Separates API from domain
- Controls data exposure
- Enables versioning

### 4. Dependency Injection
- Loose coupling
- Testability
- Flexibility

## Security Architecture

### Authentication Flow
```
1. User submits credentials
2. AuthService validates
3. JwtUtil generates token
4. Token returned to client
5. Client includes token in subsequent requests
6. JwtAuthenticationFilter validates token
7. SecurityContext populated
8. Request proceeds
```

### Authorization Levels
- **PATIENT** - View own data, test results
- **LAB_TECHNICIAN** - Manage tests, upload results
- **LAB_ADMIN** - All lab operations
- **HEALTHCARE_PROVIDER** - View patient data
- **SYSTEM_ADMIN** - Full system access

## Database Schema

### Entity Relationships
```
User (1) ←→ (1) Patient
User (1) ←→ (1) LabStaff
Patient (1) ←→ (N) TestOrder
Patient (1) ←→ (N) Appointment
LabStaff (1) ←→ (N) TestOrder
TestOrder (1) ←→ (N) TestResult
User (1) ←→ (N) Notification
User (1) ←→ (N) AuditLog
```

### Indexes
- Email, phone number (unique)
- Foreign keys
- Status fields
- Timestamp fields

## File Storage

### Structure
```
uploads/
└── results/
    ├── 1234567890_report.pdf
    ├── 1234567891_xray.jpg
    └── ...
```

### Features
- Automatic directory creation
- Unique file naming
- Type validation
- Size limits (10MB)

## Logging & Auditing

### Audit Events
- User login/logout
- Data creation/modification
- File downloads
- Result approvals
- System access

### Log Levels
- DEBUG - Development details
- INFO - General information
- WARN - Warning messages
- ERROR - Error conditions

## Testing Strategy

### Unit Tests
- Service layer logic
- Utility methods
- Validation rules

### Integration Tests
- API endpoints
- Database operations
- Security rules

### Test Data
- In-memory H2 database
- Mock objects
- Test fixtures

## Performance Considerations

### Database
- Connection pooling (HikariCP)
- Indexed columns
- Lazy loading
- Query optimization

### Caching
- Can add Spring Cache
- Session management
- Static resources

### File Handling
- Streaming for large files
- Async processing
- Cleanup jobs

## Scalability

### Horizontal Scaling
- Stateless design
- JWT tokens
- Shared database
- Load balancing ready

### Vertical Scaling
- Connection pool tuning
- JVM optimization
- Database optimization

## Monitoring & Maintenance

### Health Checks
- Database connectivity
- Disk space
- Memory usage

### Metrics
- Request counts
- Response times
- Error rates
- Active users

### Maintenance Tasks
- Log rotation
- Database backups
- File cleanup
- Security updates

## Future Enhancements

### Planned Features
1. Appointment scheduling module
2. Healthcare provider portal
3. Report generation (PDF)
4. SMS notifications
5. Real-time updates (WebSocket)
6. Analytics dashboard
7. Multi-language support
8. Mobile app API

### Technical Improvements
1. API versioning
2. Swagger/OpenAPI docs
3. Rate limiting
4. Redis caching
5. Elasticsearch for search
6. Docker containerization
7. CI/CD pipeline
8. Kubernetes deployment

## Development Guidelines

### Code Style
- Follow Java conventions
- Use Lombok annotations
- Write meaningful names
- Add JavaDoc comments

### Git Workflow
- Feature branches
- Pull requests
- Code reviews
- Semantic commits

### Documentation
- Update README for features
- Document API changes
- Add migration notes
- Update diagrams

## Troubleshooting Guide

### Common Issues
1. **Database connection** - Check PostgreSQL
2. **Port conflicts** - Change server.port
3. **JWT errors** - Verify secret key
4. **File upload fails** - Check permissions
5. **Email not sending** - Configure SMTP

### Debug Steps
1. Check application logs
2. Verify database state
3. Test with cURL
4. Review audit logs
5. Check security config

---

**Last Updated:** February 2024  
**Version:** 1.0.0  
**Author:** Iriza Lindah (AUCA - 26248)
