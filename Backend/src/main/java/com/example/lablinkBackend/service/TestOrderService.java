package com.example.lablinkBackend.service;

import com.example.lablinkBackend.dto.TestOrderDTO;
import com.example.lablinkBackend.model.LabStaff;
import com.example.lablinkBackend.model.Patient;
import com.example.lablinkBackend.model.TestOrder;
import com.example.lablinkBackend.repository.LabStaffRepository;
import com.example.lablinkBackend.repository.PatientRepository;
import com.example.lablinkBackend.repository.TestOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TestOrderService {

    private final TestOrderRepository testOrderRepository;
    private final PatientRepository patientRepository;
    private final LabStaffRepository labStaffRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;

    @Transactional
    public TestOrderDTO createTestOrder(TestOrderDTO dto) {
        Patient patient = patientRepository.findById(dto.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        TestOrder testOrder = new TestOrder();
        testOrder.setOrderNumber(generateOrderNumber());
        testOrder.setPatient(patient);
        testOrder.setTestType(TestOrder.TestType.valueOf(dto.getTestType()));
        testOrder.setStatus(TestOrder.TestStatus.PENDING);
        testOrder.setPriority(dto.getPriority() != null ? TestOrder.Priority.valueOf(dto.getPriority()) : TestOrder.Priority.NORMAL);
        testOrder.setNotes(dto.getNotes());
        testOrder.setScheduledDate(dto.getScheduledDate());

        testOrder = testOrderRepository.save(testOrder);
        auditService.logAction(patient.getUser().getId(), "CREATE", "TestOrder", testOrder.getId(), "Test order created");
        notificationService.sendTestScheduledNotification(patient.getUser().getId(), testOrder.getOrderNumber());

        return convertToDTO(testOrder);
    }

    public List<TestOrderDTO> getPatientTestOrders(Long patientId) {
        return testOrderRepository.findByPatientId(patientId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<TestOrderDTO> getTechnicianTestOrders(Long technicianId) {
        return testOrderRepository.findByAssignedTechnicianId(technicianId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<TestOrderDTO> getAllTestOrders() {
        return testOrderRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public TestOrderDTO assignTechnician(Long orderId, Long technicianId) {
        TestOrder testOrder = testOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Test order not found"));

        LabStaff technician = labStaffRepository.findById(technicianId)
                .orElseThrow(() -> new RuntimeException("Technician not found"));

        testOrder.setAssignedTechnician(technician);
        testOrder.setStatus(TestOrder.TestStatus.SCHEDULED);
        testOrder = testOrderRepository.save(testOrder);

        auditService.logAction(technician.getUser().getId(), "UPDATE", "TestOrder", testOrder.getId(), "Technician assigned");

        return convertToDTO(testOrder);
    }

    @Transactional
    public TestOrderDTO updateStatus(Long orderId, String status) {
        TestOrder testOrder = testOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Test order not found"));

        testOrder.setStatus(TestOrder.TestStatus.valueOf(status));
        if (status.equals("COMPLETED")) {
            testOrder.setCompletedDate(LocalDateTime.now());
        }
        testOrder = testOrderRepository.save(testOrder);

        auditService.logAction(testOrder.getPatient().getUser().getId(), "UPDATE", "TestOrder", testOrder.getId(), "Status updated to " + status);

        return convertToDTO(testOrder);
    }

    private String generateOrderNumber() {
        return "ORD" + System.currentTimeMillis();
    }

    private TestOrderDTO convertToDTO(TestOrder testOrder) {
        TestOrderDTO dto = new TestOrderDTO();
        dto.setId(testOrder.getId());
        dto.setOrderNumber(testOrder.getOrderNumber());
        dto.setPatientId(testOrder.getPatient().getId());
        dto.setPatientName(testOrder.getPatient().getUser().getFirstName() + " " + testOrder.getPatient().getUser().getLastName());
        if (testOrder.getAssignedTechnician() != null) {
            dto.setAssignedTechnicianId(testOrder.getAssignedTechnician().getId());
            dto.setTechnicianName(testOrder.getAssignedTechnician().getUser().getFirstName() + " " + testOrder.getAssignedTechnician().getUser().getLastName());
        }
        dto.setTestType(testOrder.getTestType().name());
        dto.setStatus(testOrder.getStatus().name());
        dto.setPriority(testOrder.getPriority().name());
        dto.setNotes(testOrder.getNotes());
        dto.setScheduledDate(testOrder.getScheduledDate());
        dto.setCompletedDate(testOrder.getCompletedDate());
        dto.setCreatedAt(testOrder.getCreatedAt());
        return dto;
    }
}
