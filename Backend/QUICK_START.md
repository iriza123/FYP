# LabLink Backend - Quick Start Guide

## Prerequisites Checklist
- [ ] Java 17 installed (`java -version`)
- [ ] Maven installed (`mvn -version`)
- [ ] PostgreSQL installed and running
- [ ] Git installed (optional)

## Step-by-Step Setup

### 1. Database Setup (5 minutes)

Open PostgreSQL command line or pgAdmin and run:

```sql
-- Create database
CREATE DATABASE lablink_db;

-- Create user (if needed)
CREATE USER postgres WITH PASSWORD 'postgres';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE lablink_db TO postgres;
```

### 2. Configure Application (2 minutes)

Edit `src/main/resources/application.properties`:

```properties
# Update these if your database credentials are different
spring.datasource.url=jdbc:postgresql://localhost:5432/lablink_db
spring.datasource.username=postgres
spring.datasource.password=postgres

# For email functionality (optional for testing)
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

### 3. Build the Project (3 minutes)

```bash
# Navigate to project directory
cd lablinkBackend

# Clean and build
mvn clean install
```

### 4. Run the Application (1 minute)

```bash
mvn spring-boot:run
```

You should see:
```
Started LablinkBackendApplication in X.XXX seconds
```

The application is now running on `http://localhost:8080`

### 5. Test the API (2 minutes)

#### Test 1: Health Check
```bash
curl http://localhost:8080/api/auth/login
```

#### Test 2: Register a Patient
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@test.com",
    "password": "Test1234",
    "firstName": "Test",
    "lastName": "Patient",
    "phoneNumber": "+250788123456",
    "role": "PATIENT"
  }'
```

Save the token from the response!

#### Test 3: Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@test.com",
    "password": "Test1234"
  }'
```

## Common Issues & Solutions

### Issue 1: Database Connection Failed
**Error:** `Connection refused` or `database "lablink_db" does not exist`

**Solution:**
1. Check PostgreSQL is running: `sudo service postgresql status`
2. Verify database exists: `psql -U postgres -l`
3. Create database if missing (see Step 1)

### Issue 2: Port 8080 Already in Use
**Error:** `Port 8080 is already in use`

**Solution:**
Add to `application.properties`:
```properties
server.port=8081
```

### Issue 3: Maven Build Fails
**Error:** `Failed to execute goal`

**Solution:**
```bash
# Clear Maven cache
mvn clean

# Try offline mode
mvn clean install -o

# Skip tests if needed
mvn clean install -DskipTests
```

### Issue 4: Email Not Sending
**Error:** Email notifications not working

**Solution:**
This is optional for testing. To enable:
1. Use Gmail with App Password
2. Enable 2FA on Gmail
3. Generate App Password
4. Update `application.properties`

For testing, you can ignore email errors.

## Next Steps

### 1. Create Test Data

Register different user types:

**Lab Technician:**
```json
{
  "email": "tech@lablink.com",
  "password": "Tech1234",
  "firstName": "Lab",
  "lastName": "Technician",
  "phoneNumber": "+250788111111",
  "role": "LAB_TECHNICIAN"
}
```

**System Admin:**
```json
{
  "email": "admin@lablink.com",
  "password": "Admin1234",
  "firstName": "System",
  "lastName": "Admin",
  "phoneNumber": "+250788222222",
  "role": "SYSTEM_ADMIN"
}
```

### 2. Explore the API

Use the `API_DOCUMENTATION.md` file for complete endpoint reference.

Recommended tools:
- **Postman** - GUI for API testing
- **cURL** - Command line testing
- **Swagger** - API documentation (can be added)

### 3. Check Database

```sql
-- View all users
SELECT * FROM users;

-- View all patients
SELECT * FROM patients;

-- View audit logs
SELECT * FROM audit_logs;
```

### 4. Monitor Logs

Watch application logs:
```bash
tail -f logs/spring.log
```

Or check console output for real-time logs.

## Development Workflow

### Making Changes

1. **Modify Code** - Edit Java files
2. **Rebuild** - `mvn clean install`
3. **Restart** - Stop (Ctrl+C) and run `mvn spring-boot:run`

### Adding Database Changes

1. Create new migration file: `V9__Your_Change.sql`
2. Place in `src/main/resources/db/migration/`
3. Restart application (Flyway runs automatically)

### Testing Endpoints

Use Postman or cURL to test your changes.

## Production Deployment

### Build JAR
```bash
mvn clean package -DskipTests
```

### Run JAR
```bash
java -jar target/lablinkBackend-0.0.1-SNAPSHOT.jar
```

### Environment Variables
```bash
export DB_URL=jdbc:postgresql://prod-host:5432/lablink_db
export DB_USERNAME=prod_user
export DB_PASSWORD=secure_password
export JWT_SECRET=very_secure_secret_key_change_this
```

## Getting Help

### Check Logs
- Application logs in console
- Database logs in PostgreSQL
- Maven logs during build

### Verify Setup
```bash
# Java version
java -version

# Maven version
mvn -version

# PostgreSQL status
sudo service postgresql status

# Check port
netstat -an | grep 8080
```

### Resources
- `README.md` - Complete documentation
- `API_DOCUMENTATION.md` - API reference
- Spring Boot Docs: https://spring.io/projects/spring-boot
- PostgreSQL Docs: https://www.postgresql.org/docs/

## Success Checklist

- [ ] Application starts without errors
- [ ] Can register a new user
- [ ] Can login and receive JWT token
- [ ] Database tables created automatically
- [ ] Can access protected endpoints with token

## What's Next?

1. **Frontend Integration** - Connect with React/Angular frontend
2. **Add More Features** - Appointments, reports, etc.
3. **Security Hardening** - HTTPS, rate limiting
4. **Performance Tuning** - Caching, optimization
5. **Monitoring** - Add logging and metrics

---

**Congratulations!** Your LabLink backend is now running. Check `API_DOCUMENTATION.md` for detailed API usage.
