# LabLink Backend - Deployment Checklist

## Pre-Deployment Checklist

### 1. Environment Setup
- [ ] Java 17 installed and configured
- [ ] Maven 3.6+ installed
- [ ] PostgreSQL 12+ installed and running
- [ ] Database created: `lablink_db`
- [ ] Database user created with proper permissions

### 2. Configuration
- [ ] Update `application.properties` with production values
- [ ] Set secure JWT secret key (minimum 256 bits)
- [ ] Configure database credentials
- [ ] Set up email server (SMTP)
- [ ] Configure file upload directory
- [ ] Set appropriate CORS origins
- [ ] Review and adjust logging levels

### 3. Security Review
- [ ] Change default JWT secret
- [ ] Use strong database passwords
- [ ] Enable HTTPS in production
- [ ] Review CORS configuration
- [ ] Verify role-based access rules
- [ ] Check file upload restrictions
- [ ] Review password policies

### 4. Database
- [ ] Database backup strategy in place
- [ ] Flyway migrations tested
- [ ] Database indexes verified
- [ ] Connection pool configured
- [ ] Database monitoring set up

### 5. Build & Test
- [ ] Run `mvn clean install`
- [ ] All tests passing
- [ ] No compilation errors
- [ ] Dependencies resolved
- [ ] JAR file created successfully

## Quick Start Commands

### Build
```bash
mvn clean install
```

### Run Locally
```bash
mvn spring-boot:run
```

### Build Production JAR
```bash
mvn clean package -DskipTests
```

### Run Production JAR
```bash
java -jar target/lablinkBackend-0.0.1-SNAPSHOT.jar
```

## Post-Deployment Verification

### 1. Health Checks
- [ ] Application starts without errors
- [ ] Database connection successful
- [ ] All migrations applied
- [ ] API endpoints responding

### 2. Functional Tests
- [ ] User registration works
- [ ] Login returns JWT token
- [ ] Protected endpoints require authentication
- [ ] Role-based access working
- [ ] File upload functional
- [ ] Email notifications sending

### 3. Security Tests
- [ ] HTTPS enabled (production)
- [ ] JWT validation working
- [ ] Unauthorized access blocked
- [ ] CORS properly configured
- [ ] SQL injection protected
- [ ] XSS protection enabled

### 4. Performance Tests
- [ ] Response times acceptable
- [ ] Database queries optimized
- [ ] File uploads working
- [ ] Concurrent users supported
- [ ] Memory usage normal

## Monitoring Setup

### Application Monitoring
- [ ] Log files configured
- [ ] Error tracking enabled
- [ ] Performance metrics collected
- [ ] Uptime monitoring active

### Database Monitoring
- [ ] Connection pool monitored
- [ ] Query performance tracked
- [ ] Backup jobs scheduled
- [ ] Disk space monitored

## Maintenance Tasks

### Daily
- [ ] Check application logs
- [ ] Monitor error rates
- [ ] Verify backup completion

### Weekly
- [ ] Review audit logs
- [ ] Check disk space
- [ ] Update dependencies (if needed)

### Monthly
- [ ] Security updates
- [ ] Performance review
- [ ] Database optimization
- [ ] Backup restoration test

## Rollback Plan

### If Deployment Fails
1. Stop application
2. Restore previous JAR version
3. Rollback database migrations (if needed)
4. Restart application
5. Verify functionality

### Database Rollback
```sql
-- Check current version
SELECT * FROM flyway_schema_history;

-- Manual rollback if needed
-- (Flyway doesn't support automatic rollback)
```

## Support Contacts

### Technical Issues
- Database: DBA team
- Infrastructure: DevOps team
- Application: Development team

### Emergency Contacts
- On-call developer
- System administrator
- Database administrator

---

**Last Updated:** February 2024  
**Version:** 1.0.0
