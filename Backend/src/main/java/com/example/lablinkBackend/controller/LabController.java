package com.example.lablinkBackend.controller;

import com.example.lablinkBackend.dto.ApiResponse;
import com.example.lablinkBackend.dto.TestOrderDTO;
import com.example.lablinkBackend.dto.TestResultDTO;
import com.example.lablinkBackend.service.TestOrderService;
import com.example.lablinkBackend.service.TestResultService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/lab")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('LAB_TECHNICIAN', 'LAB_ADMIN')")
public class LabController {

    private final TestOrderService testOrderService;
    private final TestResultService testResultService;

    @PostMapping("/test-orders")
    public ResponseEntity<ApiResponse<TestOrderDTO>> createTestOrder(@RequestBody TestOrderDTO testOrderDTO) {
        try {
            TestOrderDTO created = testOrderService.createTestOrder(testOrderDTO);
            return ResponseEntity.ok(ApiResponse.success("Test order created", created));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/test-orders/technician/{technicianId}")
    public ResponseEntity<ApiResponse<List<TestOrderDTO>>> getTechnicianOrders(@PathVariable Long technicianId) {
        try {
            List<TestOrderDTO> orders = testOrderService.getTechnicianTestOrders(technicianId);
            return ResponseEntity.ok(ApiResponse.success("Test orders retrieved", orders));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/test-orders/{orderId}/assign/{technicianId}")
    public ResponseEntity<ApiResponse<TestOrderDTO>> assignTechnician(@PathVariable Long orderId, @PathVariable Long technicianId) {
        try {
            TestOrderDTO updated = testOrderService.assignTechnician(orderId, technicianId);
            return ResponseEntity.ok(ApiResponse.success("Technician assigned", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/test-orders/{orderId}/status")
    public ResponseEntity<ApiResponse<TestOrderDTO>> updateOrderStatus(@PathVariable Long orderId, @RequestParam String status) {
        try {
            TestOrderDTO updated = testOrderService.updateStatus(orderId, status);
            return ResponseEntity.ok(ApiResponse.success("Status updated", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/test-results/{testOrderId}")
    public ResponseEntity<ApiResponse<TestResultDTO>> uploadTestResult(
            @PathVariable Long testOrderId,
            @RequestPart("data") TestResultDTO testResultDTO,
            @RequestPart(value = "file", required = false) MultipartFile file) {
        try {
            TestResultDTO created = testResultService.uploadTestResult(testOrderId, testResultDTO, file);
            return ResponseEntity.ok(ApiResponse.success("Test result uploaded", created));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/test-results/{resultId}/approve/{approverId}")
    public ResponseEntity<ApiResponse<TestResultDTO>> approveResult(@PathVariable Long resultId, @PathVariable Long approverId) {
        try {
            TestResultDTO approved = testResultService.approveResult(resultId, approverId);
            return ResponseEntity.ok(ApiResponse.success("Result approved", approved));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/test-results/order/{testOrderId}")
    public ResponseEntity<ApiResponse<List<TestResultDTO>>> getOrderResults(@PathVariable Long testOrderId) {
        try {
            List<TestResultDTO> results = testResultService.getTestOrderResults(testOrderId);
            return ResponseEntity.ok(ApiResponse.success("Results retrieved", results));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
