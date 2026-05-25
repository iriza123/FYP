# Requirements Document

## Introduction

This document defines the requirements for the **System Configuration & Backup** feature of the LabLink Backend. The feature extends the existing admin capabilities with two major areas:

1. **System Configuration** — allows administrators to manage global system settings, laboratory departments, notification preferences, appointment slot templates, backup schedules, and system branding from a centralized API.
2. **Backup & Recovery** — provides automated and manual database backup capabilities, backup history tracking, soft-delete recovery (restore deleted data), and disaster recovery management.

The feature is implemented as a Spring Boot REST API secured with JWT authentication, using JPA/Hibernate with PostgreSQL and Flyway-managed schema migrations. All endpoints are restricted to users with the `SYSTEM_ADMIN` role.

---

## Glossary

- **System_Config_Service**: The Spring service responsible for reading and persisting system-wide configuration settings.
- **Department_Service**: The Spring service responsible for managing laboratory department records.
- **Notification_Config_Service**: The Spring service responsible for managing notification channel and template settings.
- **Appointment_Slot_Service**: The Spring service responsible for managing appointment slot templates and availability windows.
- **Backup_Service**: The Spring service responsible for triggering, storing, and managing database backup operations.
- **Recovery_Service**: The Spring service responsible for restoring soft-deleted records and managing disaster recovery operations.
- **Admin**: A user with the `SYSTEM_ADMIN` role authenticated via a valid JWT token.
- **System_Setting**: A key-value configuration entry stored in the `system_settings` table.
- **Department**: A laboratory department record stored in the `departments` table.
- **Appointment_Slot_Template**: A reusable time-window definition stored in the `appointment_slot_templates` table.
- **Backup_Record**: A metadata record describing a database backup stored in the `backup_records` table.
- **Soft-Deleted Record**: A database row marked with a non-null `deleted_at` timestamp rather than physically removed.
- **Branding_Setting**: A `System_Setting` whose key belongs to the branding namespace (e.g., `branding.lab_name`, `branding.logo_url`).
- **Notification_Setting**: A `System_Setting` whose key belongs to the notification namespace (e.g., `notification.email_enabled`).
- **Backup_Schedule_Setting**: A `System_Setting` whose key belongs to the backup namespace (e.g., `backup.cron_expression`).

---

## Requirements

### Requirement 1: Manage General System Settings

**User Story:** As an Admin, I want to view and update global system settings, so that I can control system-wide behaviour without redeploying the application.

#### Acceptance Criteria

1. THE `System_Config_Service` SHALL expose a REST endpoint `GET /api/admin/config/settings` that returns all `System_Setting` records as a key-value map.
2. WHEN an Admin submits a `PUT /api/admin/config/settings` request with a valid key-value payload, THE `System_Config_Service` SHALL persist each entry to the `system_settings` table and return the updated map.
3. IF a submitted setting key does not match a recognised configuration key, THEN THE `System_Config_Service` SHALL return HTTP 400 with a descriptive error message identifying the invalid key.
4. THE `System_Config_Service` SHALL record every settings update in the audit log with action `UPDATE`, entity type `SystemSetting`, and the Admin's user ID.
5. WHEN a setting value exceeds 1000 characters, THE `System_Config_Service` SHALL return HTTP 400 with an error message stating the maximum length.

---

### Requirement 2: Manage Laboratory Departments

**User Story:** As an Admin, I want to create, update, and deactivate laboratory departments, so that test orders and staff can be organised by department.

#### Acceptance Criteria

1. THE `Department_Service` SHALL expose a REST endpoint `GET /api/admin/departments` that returns all department records including their active/inactive status.
2. WHEN an Admin submits a `POST /api/admin/departments` request with a unique department name and description, THE `Department_Service` SHALL persist the new department and return the created record with HTTP 201.
3. IF an Admin submits a `POST /api/admin/departments` request with a department name that already exists, THEN THE `Department_Service` SHALL return HTTP 409 with an error message stating the name is already in use.
4. WHEN an Admin submits a `PUT /api/admin/departments/{departmentId}` request with updated fields, THE `Department_Service` SHALL update the department record and return the updated record.
5. IF a `PUT /api/admin/departments/{departmentId}` request references a non-existent department ID, THEN THE `Department_Service` SHALL return HTTP 404 with an error message.
6. WHEN an Admin submits a `DELETE /api/admin/departments/{departmentId}` request, THE `Department_Service` SHALL set the department's `isActive` flag to `false` rather than physically deleting the record.
7. THE `Department_Service` SHALL record every create, update, and deactivation in the audit log with the Admin's user ID.

---

### Requirement 3: Configure Notification Settings

**User Story:** As an Admin, I want to configure notification channels and templates, so that the system sends the right messages through the right channels.

#### Acceptance Criteria

1. THE `Notification_Config_Service` SHALL expose a REST endpoint `GET /api/admin/config/notifications` that returns all notification-namespace `System_Setting` records.
2. WHEN an Admin submits a `PUT /api/admin/config/notifications` request with updated notification settings, THE `Notification_Config_Service` SHALL persist the changes and return the updated notification settings.
3. WHILE email notifications are enabled (`notification.email_enabled = true`), THE `Notification_Config_Service` SHALL validate that `notification.smtp_host` and `notification.smtp_port` are present; IF either is missing, THEN THE `Notification_Config_Service` SHALL return HTTP 400 with an error message identifying the missing field.
4. WHEN an Admin submits a `POST /api/admin/config/notifications/test` request with a target email address, THE `Notification_Config_Service` SHALL send a test email to that address and return HTTP 200 on success.
5. IF the test email delivery fails, THEN THE `Notification_Config_Service` SHALL return HTTP 502 with an error message describing the delivery failure.
6. THE `Notification_Config_Service` SHALL record every notification settings update in the audit log with action `UPDATE`, entity type `NotificationSetting`, and the Admin's user ID.

---

### Requirement 4: Configure Appointment Slots

**User Story:** As an Admin, I want to define appointment slot templates with start times, durations, and capacity, so that patients can book appointments within controlled availability windows.

#### Acceptance Criteria

1. THE `Appointment_Slot_Service` SHALL expose a REST endpoint `GET /api/admin/config/appointment-slots` that returns all `Appointment_Slot_Template` records.
2. WHEN an Admin submits a `POST /api/admin/config/appointment-slots` request with a valid start time, duration in minutes, and capacity, THE `Appointment_Slot_Service` SHALL persist the template and return the created record with HTTP 201.
3. IF a submitted slot duration is less than 5 minutes or greater than 480 minutes, THEN THE `Appointment_Slot_Service` SHALL return HTTP 400 with an error message stating the valid range.
4. IF a submitted slot capacity is less than 1, THEN THE `Appointment_Slot_Service` SHALL return HTTP 400 with an error message.
5. WHEN an Admin submits a `PUT /api/admin/config/appointment-slots/{slotId}` request with updated fields, THE `Appointment_Slot_Service` SHALL update the template and return the updated record.
6. WHEN an Admin submits a `DELETE /api/admin/config/appointment-slots/{slotId}` request, THE `Appointment_Slot_Service` SHALL deactivate the slot template by setting its `isActive` flag to `false`.
7. THE `Appointment_Slot_Service` SHALL record every create, update, and deactivation in the audit log with the Admin's user ID.

---

### Requirement 5: Customize System Branding

**User Story:** As an Admin, I want to configure the laboratory name, logo URL, and contact details, so that the system reflects the laboratory's identity in reports and notifications.

#### Acceptance Criteria

1. THE `System_Config_Service` SHALL expose a REST endpoint `GET /api/admin/config/branding` that returns all branding-namespace `System_Setting` records (`branding.*` keys).
2. WHEN an Admin submits a `PUT /api/admin/config/branding` request with updated branding fields, THE `System_Config_Service` SHALL persist the changes and return the updated branding settings.
3. IF the submitted `branding.logo_url` value is not a valid URL format, THEN THE `System_Config_Service` SHALL return HTTP 400 with an error message.
4. IF the submitted `branding.lab_name` value is blank or exceeds 200 characters, THEN THE `System_Config_Service` SHALL return HTTP 400 with an error message.
5. THE `System_Config_Service` SHALL record every branding update in the audit log with action `UPDATE`, entity type `BrandingSetting`, and the Admin's user ID.

---

### Requirement 6: Configure Backup Schedules

**User Story:** As an Admin, I want to configure the automatic backup schedule using a cron expression, so that database backups occur at predictable intervals without manual intervention.

#### Acceptance Criteria

1. THE `System_Config_Service` SHALL expose a REST endpoint `GET /api/admin/config/backup-schedule` that returns the current backup schedule settings (`backup.*` keys).
2. WHEN an Admin submits a `PUT /api/admin/config/backup-schedule` request with a valid cron expression, THE `System_Config_Service` SHALL persist the expression and return the updated schedule settings.
3. IF the submitted cron expression is syntactically invalid, THEN THE `System_Config_Service` SHALL return HTTP 400 with an error message describing the syntax error.
4. WHEN the backup schedule is updated, THE `Backup_Service` SHALL reschedule the automatic backup task to use the new cron expression without requiring an application restart.
5. THE `System_Config_Service` SHALL record every backup schedule update in the audit log with action `UPDATE`, entity type `BackupScheduleSetting`, and the Admin's user ID.

---

### Requirement 7: Automatic Database Backup

**User Story:** As an Admin, I want the system to automatically back up the database on a configurable schedule, so that data is protected without requiring manual action.

#### Acceptance Criteria

1. WHILE the backup schedule is enabled (`backup.enabled = true`), THE `Backup_Service` SHALL execute a database backup according to the configured cron expression.
2. WHEN a scheduled backup completes successfully, THE `Backup_Service` SHALL create a `Backup_Record` with status `COMPLETED`, file path, file size in bytes, and completion timestamp.
3. IF a scheduled backup fails, THEN THE `Backup_Service` SHALL create a `Backup_Record` with status `FAILED` and an error message, and SHALL send a `SYSTEM_ALERT` notification to all active `SYSTEM_ADMIN` users.
4. THE `Backup_Service` SHALL retain backup files for the number of days specified in `backup.retention_days`; WHEN a backup file exceeds the retention period, THE `Backup_Service` SHALL delete the file and mark the corresponding `Backup_Record` as `EXPIRED`.
5. THE `Backup_Service` SHALL record every backup execution in the audit log with action `BACKUP`, entity type `BackupRecord`, and a system user ID.

---

### Requirement 8: Manual Database Backup

**User Story:** As an Admin, I want to trigger a database backup on demand, so that I can create a backup before performing risky operations.

#### Acceptance Criteria

1. WHEN an Admin submits a `POST /api/admin/backup/trigger` request, THE `Backup_Service` SHALL initiate a database backup immediately and return HTTP 202 with the new `Backup_Record` ID.
2. WHEN the manually triggered backup completes, THE `Backup_Service` SHALL update the `Backup_Record` status to `COMPLETED` with the file path, file size, and completion timestamp.
3. IF the manually triggered backup fails, THEN THE `Backup_Service` SHALL update the `Backup_Record` status to `FAILED` with an error message and return the failure details.
4. THE `Backup_Service` SHALL record the manual backup trigger in the audit log with action `MANUAL_BACKUP`, entity type `BackupRecord`, and the Admin's user ID.

---

### Requirement 9: Backup History Tracking

**User Story:** As an Admin, I want to view the history of all backup operations, so that I can verify backup health and investigate failures.

#### Acceptance Criteria

1. THE `Backup_Service` SHALL expose a REST endpoint `GET /api/admin/backup/history` that returns all `Backup_Record` entries ordered by creation timestamp descending.
2. WHEN an Admin submits a `GET /api/admin/backup/history` request with optional `status` and `from`/`to` date-range query parameters, THE `Backup_Service` SHALL return only the `Backup_Record` entries matching the filter criteria.
3. THE `Backup_Service` SHALL expose a REST endpoint `GET /api/admin/backup/history/{backupId}` that returns the full details of a single `Backup_Record`.
4. IF a `GET /api/admin/backup/history/{backupId}` request references a non-existent backup ID, THEN THE `Backup_Service` SHALL return HTTP 404 with an error message.
5. WHEN an Admin submits a `DELETE /api/admin/backup/history/{backupId}` request, THE `Backup_Service` SHALL delete the `Backup_Record` metadata entry and, IF the associated backup file exists on disk, SHALL also delete the file.

---

### Requirement 10: Restore Soft-Deleted Data

**User Story:** As an Admin, I want to restore records that were soft-deleted, so that accidentally removed data can be recovered without a full database restore.

#### Acceptance Criteria

1. THE `Recovery_Service` SHALL expose a REST endpoint `GET /api/admin/recovery/deleted` that returns all soft-deleted records across supported entity types (`User`, `Patient`, `Department`), including the entity type, entity ID, and deletion timestamp.
2. WHEN an Admin submits a `POST /api/admin/recovery/restore/{entityType}/{entityId}` request, THE `Recovery_Service` SHALL clear the `deleted_at` field on the target record and return HTTP 200 with the restored record.
3. IF the target record for restoration does not exist or is not in a soft-deleted state, THEN THE `Recovery_Service` SHALL return HTTP 404 with an error message.
4. THE `Recovery_Service` SHALL record every restoration in the audit log with action `RESTORE`, entity type matching the restored entity, entity ID, and the Admin's user ID.
5. WHEN a `User` record is restored, THE `Recovery_Service` SHALL also restore the associated `Patient` or `LabStaff` record if one exists and is also soft-deleted.

---

### Requirement 11: Disaster Recovery Management

**User Story:** As an Admin, I want to restore the database from a specific backup file, so that the system can be recovered after a catastrophic data loss event.

#### Acceptance Criteria

1. THE `Recovery_Service` SHALL expose a REST endpoint `POST /api/admin/recovery/restore-backup/{backupId}` that initiates a database restore from the specified `Backup_Record`.
2. WHEN a restore operation is initiated, THE `Recovery_Service` SHALL return HTTP 202 immediately and execute the restore asynchronously, updating a `Recovery_Record` with progress status.
3. IF the backup file referenced by `backupId` does not exist on disk, THEN THE `Recovery_Service` SHALL return HTTP 404 with an error message before initiating the restore.
4. WHEN the restore operation completes successfully, THE `Recovery_Service` SHALL update the `Recovery_Record` status to `COMPLETED` and send a `SYSTEM_ALERT` notification to all active `SYSTEM_ADMIN` users.
5. IF the restore operation fails, THEN THE `Recovery_Service` SHALL update the `Recovery_Record` status to `FAILED` with an error message and send a `SYSTEM_ALERT` notification to all active `SYSTEM_ADMIN` users.
6. THE `Recovery_Service` SHALL record every restore initiation in the audit log with action `DISASTER_RECOVERY`, entity type `RecoveryRecord`, and the Admin's user ID.
7. THE `Recovery_Service` SHALL expose a REST endpoint `GET /api/admin/recovery/status/{recoveryId}` that returns the current status and progress of a recovery operation.
