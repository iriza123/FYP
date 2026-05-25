package com.example.lablinkBackend.controller;

import com.example.lablinkBackend.dto.ApiResponse;
import com.example.lablinkBackend.dto.PatientDTO;
import com.example.lablinkBackend.model.AuditLog;
import com.example.lablinkBackend.model.User;
import com.example.lablinkBackend.repository.UserRepository;
import com.example.lablinkBackend.service.AuditService;
import com.example.lablinkBackend.service.PatientService;
import com.example.lablinkBackend.service.TestResultService;
import com.example.lablinkBackend.service.TestOrderService;
import com.example.lablinkBackend.service.NotificationService;
import com.example.lablinkBackend.repository.AppointmentRepository;
import com.example.lablinkBackend.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SYSTEM_ADMIN')")
public class AdminController {

    private final PatientService patientService;
    private final AuditService auditService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TestResultService testResultService;
    private final TestOrderService testOrderService;
    private final AppointmentRepository appointmentRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;

    /** Dashboard statistics — all key metrics in one call */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardStats() {
        try {
            List<User> allUsers = userRepository.findAll();

            long totalPatients    = allUsers.stream().filter(u -> u.getRole() == User.Role.PATIENT).count();
            long totalLabStaff    = allUsers.stream().filter(u -> u.getRole() == User.Role.LAB_TECHNICIAN).count();
            long totalDoctors     = allUsers.stream().filter(u -> u.getRole() == User.Role.HEALTHCARE_PROVIDER).count();
            long totalAdmins      = allUsers.stream().filter(u -> u.getRole() == User.Role.SYSTEM_ADMIN).count();
            long activeUsers      = allUsers.stream().filter(User::getIsActive).count();
            long inactiveUsers    = allUsers.stream().filter(u -> !u.getIsActive()).count();

            List<AuditLog> recentLogs = auditService.getAllAuditLogs();
            long loginEvents  = recentLogs.stream().filter(l -> "LOGIN".equals(l.getAction())).count();
            long createEvents = recentLogs.stream().filter(l -> "CREATE".equals(l.getAction())).count();
            long updateEvents = recentLogs.stream().filter(l -> "UPDATE".equals(l.getAction())).count();

            Map<String, Object> stats = new java.util.LinkedHashMap<>();
            stats.put("totalPatients",    totalPatients);
            stats.put("totalLabStaff",    totalLabStaff);
            stats.put("totalDoctors",     totalDoctors);
            stats.put("totalAdmins",      totalAdmins);
            stats.put("totalUsers",       allUsers.size());
            stats.put("activeUsers",      activeUsers);
            stats.put("inactiveUsers",    inactiveUsers);
            stats.put("totalAuditEvents", recentLogs.size());
            stats.put("loginEvents",      loginEvents);
            stats.put("createEvents",     createEvents);
            stats.put("updateEvents",     updateEvents);

            return ResponseEntity.ok(ApiResponse.success("Stats retrieved", stats));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/patients")
    public ResponseEntity<ApiResponse<List<PatientDTO>>> getAllPatients() {
        try {
            List<PatientDTO> patients = patientService.getAllPatients();
            return ResponseEntity.ok(ApiResponse.success("Patients retrieved", patients));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /** Get ALL users (all roles) — for admin user management table */
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllUsers() {
        try {
            List<Map<String, Object>> users = userRepository.findAll().stream().map(u -> {
                Map<String, Object> m = new java.util.LinkedHashMap<>();
                m.put("id", u.getId());
                m.put("firstName", u.getFirstName());
                m.put("lastName", u.getLastName());
                m.put("email", u.getEmail());
                m.put("phoneNumber", u.getPhoneNumber());
                m.put("role", u.getRole().name());
                m.put("isActive", u.getIsActive());
                m.put("isVerified", u.getIsVerified());
                m.put("createdAt", u.getCreatedAt());
                return m;
            }).collect(java.util.stream.Collectors.toList());
            return ResponseEntity.ok(ApiResponse.success("Users retrieved", users));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /** Edit user information */
    @PutMapping("/users/{userId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> editUser(
            @PathVariable Long userId,
            @RequestBody Map<String, String> updates) {
        try {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            if (updates.containsKey("firstName"))   user.setFirstName(updates.get("firstName"));
            if (updates.containsKey("lastName"))    user.setLastName(updates.get("lastName"));
            if (updates.containsKey("phoneNumber")) user.setPhoneNumber(updates.get("phoneNumber"));
            if (updates.containsKey("role")) {
                user.setRole(User.Role.valueOf(updates.get("role")));
            }
            userRepository.save(user);
            auditService.logAction(userId, "UPDATE", "User", userId, "User info updated by admin");

            Map<String, Object> result = new java.util.LinkedHashMap<>();
            result.put("id", user.getId());
            result.put("firstName", user.getFirstName());
            result.put("lastName", user.getLastName());
            result.put("email", user.getEmail());
            result.put("phoneNumber", user.getPhoneNumber());
            result.put("role", user.getRole().name());
            result.put("isActive", user.getIsActive());
            return ResponseEntity.ok(ApiResponse.success("User updated", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /** Delete a user permanently */
    @DeleteMapping("/users/{userId}")
    public ResponseEntity<ApiResponse<String>> deleteUser(@PathVariable Long userId) {
        try {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            // Prevent deleting the last admin
            if (user.getRole() == User.Role.SYSTEM_ADMIN) {
                long adminCount = userRepository.findAll().stream()
                        .filter(u -> u.getRole() == User.Role.SYSTEM_ADMIN && u.getIsActive()).count();
                if (adminCount <= 1) {
                    throw new RuntimeException("Cannot delete the last active administrator");
                }
            }
            auditService.logAction(userId, "DELETE", "User", userId, "User deleted by admin");
            userRepository.deleteById(userId);
            return ResponseEntity.ok(ApiResponse.success("User deleted successfully", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /** Activate or deactivate a user */
    @PutMapping("/users/{userId}/status")
    public ResponseEntity<ApiResponse<String>> setUserStatus(
            @PathVariable Long userId,
            @RequestParam boolean active) {
        try {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            user.setIsActive(active);
            userRepository.save(user);
            auditService.logAction(userId, active ? "ACTIVATE" : "DEACTIVATE", "User", userId,
                    "User " + (active ? "activated" : "deactivated") + " by admin");
            return ResponseEntity.ok(ApiResponse.success("User status updated", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /** Admin force-reset a user's password */
    @PutMapping("/users/{userId}/reset-password")
    public ResponseEntity<ApiResponse<String>> adminResetPassword(
            @PathVariable Long userId,
            @RequestParam String newPassword) {
        try {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.save(user);
            auditService.logAction(userId, "UPDATE", "User", userId, "Password reset by admin");
            return ResponseEntity.ok(ApiResponse.success("Password reset successfully", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── Lab Results Management ────────────────────────────────────────────────

    /** View all test results */
    @GetMapping("/lab-results")
    public ResponseEntity<ApiResponse<List<com.example.lablinkBackend.dto.TestResultDTO>>> getAllLabResults() {
        try {
            return ResponseEntity.ok(ApiResponse.success("Results retrieved", testResultService.getAllResults()));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    /** Approve a result */
    @PutMapping("/lab-results/{resultId}/approve")
    public ResponseEntity<ApiResponse<com.example.lablinkBackend.dto.TestResultDTO>> approveLabResult(
            @PathVariable Long resultId, @RequestParam Long approverId) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Result approved", testResultService.approveResult(resultId, approverId)));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    /** Reject a result */
    @PutMapping("/lab-results/{resultId}/reject")
    public ResponseEntity<ApiResponse<com.example.lablinkBackend.dto.TestResultDTO>> rejectLabResult(
            @PathVariable Long resultId,
            @RequestParam Long rejectorId,
            @RequestParam(required = false) String reason) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Result rejected", testResultService.rejectResult(resultId, rejectorId, reason)));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    /** Get all test orders */
    @GetMapping("/test-orders")
    public ResponseEntity<ApiResponse<List<com.example.lablinkBackend.dto.TestOrderDTO>>> getAllTestOrders() {
        try {
            List<com.example.lablinkBackend.dto.TestOrderDTO> orders = testOrderService.getAllTestOrders();
            return ResponseEntity.ok(ApiResponse.success("Orders retrieved", orders));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    /** Assign technician to a test order */
    @PutMapping("/test-orders/{orderId}/assign/{technicianId}")
    public ResponseEntity<ApiResponse<com.example.lablinkBackend.dto.TestOrderDTO>> assignTechnician(
            @PathVariable Long orderId, @PathVariable Long technicianId) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Technician assigned", testOrderService.assignTechnician(orderId, technicianId)));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    /** Update test order status */
    @PutMapping("/test-orders/{orderId}/status")
    public ResponseEntity<ApiResponse<com.example.lablinkBackend.dto.TestOrderDTO>> updateOrderStatus(
            @PathVariable Long orderId, @RequestParam String status) {
        try {
            return ResponseEntity.ok(ApiResponse.success("Status updated", testOrderService.updateStatus(orderId, status)));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    // ── Appointment Management ────────────────────────────────────────────────

    @GetMapping("/appointments")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllAppointments() {
        try {
            List<Map<String, Object>> list = appointmentRepository.findAll().stream().map(a -> {
                Map<String, Object> m = new java.util.LinkedHashMap<>();
                m.put("id", a.getId());
                m.put("patientName", a.getPatient().getUser().getFirstName() + " " + a.getPatient().getUser().getLastName());
                m.put("patientId", a.getPatient().getId());
                m.put("appointmentDate", a.getAppointmentDate());
                m.put("testType", a.getTestType().name());
                m.put("status", a.getStatus().name());
                m.put("notes", a.getNotes());
                m.put("preparationInstructions", a.getPreparationInstructions());
                m.put("createdAt", a.getCreatedAt());
                return m;
            }).collect(java.util.stream.Collectors.toList());
            return ResponseEntity.ok(ApiResponse.success("Appointments retrieved", list));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    @PutMapping("/appointments/{id}/status")
    public ResponseEntity<ApiResponse<String>> updateAppointmentStatus(
            @PathVariable Long id, @RequestParam String status) {
        try {
            com.example.lablinkBackend.model.Appointment apt = appointmentRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Appointment not found"));
            apt.setStatus(com.example.lablinkBackend.model.Appointment.AppointmentStatus.valueOf(status));
            appointmentRepository.save(apt);
            auditService.logAction(id, "UPDATE", "Appointment", id, "Appointment status changed to " + status);
            return ResponseEntity.ok(ApiResponse.success("Appointment updated", null));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    @PutMapping("/appointments/{id}/reschedule")
    public ResponseEntity<ApiResponse<String>> rescheduleAppointment(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime newDate) {
        try {
            com.example.lablinkBackend.model.Appointment apt = appointmentRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Appointment not found"));
            apt.setAppointmentDate(newDate);
            apt.setStatus(com.example.lablinkBackend.model.Appointment.AppointmentStatus.SCHEDULED);
            appointmentRepository.save(apt);
            notificationService.sendAppointmentReminder(apt.getPatient().getUser().getId(), newDate);
            auditService.logAction(id, "UPDATE", "Appointment", id, "Appointment rescheduled to " + newDate);
            return ResponseEntity.ok(ApiResponse.success("Appointment rescheduled", null));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    // ── Notification Management ───────────────────────────────────────────────

    @GetMapping("/notifications")
    public ResponseEntity<ApiResponse<List<com.example.lablinkBackend.model.Notification>>> getAllNotifications() {
        try {
            return ResponseEntity.ok(ApiResponse.success("Notifications retrieved", notificationRepository.findAll()));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    @PostMapping("/notifications/send")
    public ResponseEntity<ApiResponse<String>> sendNotificationToUser(
            @RequestParam Long userId,
            @RequestParam String title,
            @RequestParam String message,
            @RequestParam(defaultValue = "SYSTEM_ALERT") String type) {
        try {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            com.example.lablinkBackend.model.Notification n = new com.example.lablinkBackend.model.Notification();
            n.setUser(user);
            n.setTitle(title);
            n.setMessage(message);
            n.setType(com.example.lablinkBackend.model.Notification.NotificationType.valueOf(type));
            n.setChannel(com.example.lablinkBackend.model.Notification.NotificationChannel.ALL);
            n.setIsSent(true);
            n.setSentAt(java.time.LocalDateTime.now());
            notificationRepository.save(n);
            auditService.logAction(userId, "CREATE", "Notification", n.getId(), "Notification sent by admin");
            return ResponseEntity.ok(ApiResponse.success("Notification sent", null));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    @PostMapping("/notifications/broadcast")
    public ResponseEntity<ApiResponse<String>> broadcastNotification(
            @RequestParam String title,
            @RequestParam String message,
            @RequestParam(defaultValue = "SYSTEM_ALERT") String type,
            @RequestParam(defaultValue = "PATIENT") String targetRole) {
        try {
            List<User> targets = userRepository.findAll().stream()
                    .filter(u -> targetRole.equals("ALL") || u.getRole().name().equals(targetRole))
                    .collect(java.util.stream.Collectors.toList());
            for (User u : targets) {
                com.example.lablinkBackend.model.Notification n = new com.example.lablinkBackend.model.Notification();
                n.setUser(u); n.setTitle(title); n.setMessage(message);
                n.setType(com.example.lablinkBackend.model.Notification.NotificationType.valueOf(type));
                n.setChannel(com.example.lablinkBackend.model.Notification.NotificationChannel.IN_APP);
                n.setIsSent(true); n.setSentAt(java.time.LocalDateTime.now());
                notificationRepository.save(n);
            }
            return ResponseEntity.ok(ApiResponse.success("Broadcast sent to " + targets.size() + " users", null));
        } catch (Exception e) { return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage())); }
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAllAuditLogs() {        try {
            List<AuditLog> logs = auditService.getAllAuditLogs();
            return ResponseEntity.ok(ApiResponse.success("Audit logs retrieved", logs));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/audit-logs/user/{userId}")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getUserAuditLogs(@PathVariable Long userId) {
        try {
            List<AuditLog> logs = auditService.getUserAuditLogs(userId);
            return ResponseEntity.ok(ApiResponse.success("User audit logs retrieved", logs));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/audit-logs/date-range")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditLogsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
        try {
            List<AuditLog> logs = auditService.getAuditLogsByDateRange(start, end);
            return ResponseEntity.ok(ApiResponse.success("Audit logs retrieved", logs));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
