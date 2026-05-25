package com.example.lablinkBackend.controller;

import com.example.lablinkBackend.dto.ApiResponse;
import com.example.lablinkBackend.dto.PatientDTO;
import com.example.lablinkBackend.dto.TestOrderDTO;
import com.example.lablinkBackend.dto.TestResultDTO;
import com.example.lablinkBackend.model.Notification;
import com.example.lablinkBackend.service.NotificationService;
import com.example.lablinkBackend.service.PatientService;
import com.example.lablinkBackend.service.TestOrderService;
import com.example.lablinkBackend.service.TestResultService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patient")
@RequiredArgsConstructor
@PreAuthorize("hasRole('PATIENT')")
public class PatientController {

    private final PatientService patientService;
    private final TestOrderService testOrderService;
    private final TestResultService testResultService;
    private final NotificationService notificationService;

    @GetMapping("/profile/{userId}")
    public ResponseEntity<ApiResponse<PatientDTO>> getProfile(@PathVariable Long userId) {
        try {
            PatientDTO patient = patientService.getPatientByUserId(userId);
            return ResponseEntity.ok(ApiResponse.success("Profile retrieved", patient));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/profile/{id}")
    public ResponseEntity<ApiResponse<PatientDTO>> updateProfile(@PathVariable Long id, @RequestBody PatientDTO patientDTO) {
        try {
            PatientDTO updated = patientService.updatePatient(id, patientDTO);
            return ResponseEntity.ok(ApiResponse.success("Profile updated", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/test-orders/{patientId}")
    public ResponseEntity<ApiResponse<List<TestOrderDTO>>> getTestOrders(@PathVariable Long patientId) {
        try {
            List<TestOrderDTO> orders = testOrderService.getPatientTestOrders(patientId);
            return ResponseEntity.ok(ApiResponse.success("Test orders retrieved", orders));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/test-results/{patientId}")
    public ResponseEntity<ApiResponse<List<TestResultDTO>>> getTestResults(@PathVariable Long patientId) {
        try {
            List<TestResultDTO> results = testResultService.getPatientResults(patientId);
            return ResponseEntity.ok(ApiResponse.success("Test results retrieved", results));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/notifications/{userId}")
    public ResponseEntity<ApiResponse<List<Notification>>> getNotifications(@PathVariable Long userId) {
        try {
            List<Notification> notifications = notificationService.getUserNotifications(userId);
            return ResponseEntity.ok(ApiResponse.success("Notifications retrieved", notifications));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/notifications/{notificationId}/read")
    public ResponseEntity<ApiResponse<String>> markNotificationAsRead(@PathVariable Long notificationId) {
        try {
            notificationService.markAsRead(notificationId);
            return ResponseEntity.ok(ApiResponse.success("Notification marked as read", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
