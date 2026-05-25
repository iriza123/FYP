package com.example.lablinkBackend.service;

import com.example.lablinkBackend.dto.TestResultDTO;
import com.example.lablinkBackend.model.TestOrder;
import com.example.lablinkBackend.model.TestResult;
import com.example.lablinkBackend.repository.TestOrderRepository;
import com.example.lablinkBackend.repository.TestResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TestResultService {

    private final TestResultRepository testResultRepository;
    private final TestOrderRepository testOrderRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final String uploadDir = "./uploads/results/";

    @Transactional
    public TestResultDTO uploadTestResult(Long testOrderId, TestResultDTO dto, MultipartFile file) throws IOException {
        TestOrder testOrder = testOrderRepository.findById(testOrderId)
                .orElseThrow(() -> new RuntimeException("Test order not found"));

        TestResult testResult = new TestResult();
        testResult.setTestOrder(testOrder);
        testResult.setTestName(dto.getTestName());
        testResult.setResult(dto.getResult());
        testResult.setInterpretation(dto.getInterpretation());
        testResult.setReferenceRange(dto.getReferenceRange());
        testResult.setUnit(dto.getUnit());
        testResult.setResultStatus(dto.getResultStatus() != null ? 
                TestResult.ResultStatus.valueOf(dto.getResultStatus()) : TestResult.ResultStatus.PENDING_REVIEW);

        if (file != null && !file.isEmpty()) {
            String fileName = saveFile(file);
            testResult.setFileName(fileName);
            testResult.setFilePath(uploadDir + fileName);
            testResult.setFileType(file.getContentType());
        }

        testResult = testResultRepository.save(testResult);
        testOrder.setStatus(TestOrder.TestStatus.COMPLETED);
        testOrder.setCompletedDate(LocalDateTime.now());
        testOrderRepository.save(testOrder);

        auditService.logAction(testOrder.getPatient().getUser().getId(), "CREATE", "TestResult", testResult.getId(), "Test result uploaded");

        return convertToDTO(testResult);
    }

    public List<TestResultDTO> getTestOrderResults(Long testOrderId) {
        return testResultRepository.findByTestOrderId(testOrderId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<TestResultDTO> getAllResults() {
        return testResultRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public TestResultDTO rejectResult(Long resultId, Long rejectorId, String reason) {
        TestResult testResult = testResultRepository.findById(resultId)
                .orElseThrow(() -> new RuntimeException("Test result not found"));
        testResult.setResultStatus(TestResult.ResultStatus.REJECTED);
        testResult.setIsApproved(false);
        testResult.setInterpretation("REJECTED: " + (reason != null ? reason : "Incorrect result"));
        testResult = testResultRepository.save(testResult);
        auditService.logAction(rejectorId, "REJECT", "TestResult", testResult.getId(), "Test result rejected: " + reason);
        return convertToDTO(testResult);
    }

    public List<TestResultDTO> getPatientResults(Long patientId) {
        List<TestOrder> testOrders = testOrderRepository.findByPatientId(patientId);
        return testOrders.stream()
                .flatMap(order -> order.getTestResults().stream())
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public TestResultDTO approveResult(Long resultId, Long approverId) {
        TestResult testResult = testResultRepository.findById(resultId)
                .orElseThrow(() -> new RuntimeException("Test result not found"));

        testResult.setIsApproved(true);
        testResult.setApprovedBy(approverId);
        testResult.setApprovedAt(LocalDateTime.now());
        testResult = testResultRepository.save(testResult);

        notificationService.sendResultAvailableNotification(
                testResult.getTestOrder().getPatient().getUser().getId(),
                testResult.getTestOrder().getOrderNumber()
        );

        auditService.logAction(approverId, "APPROVE", "TestResult", testResult.getId(), "Test result approved");

        return convertToDTO(testResult);
    }

    private String saveFile(MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath);

        return fileName;
    }

    private TestResultDTO convertToDTO(TestResult testResult) {
        TestResultDTO dto = new TestResultDTO();
        dto.setId(testResult.getId());
        dto.setTestOrderId(testResult.getTestOrder().getId());
        dto.setOrderNumber(testResult.getTestOrder().getOrderNumber());
        dto.setTestName(testResult.getTestName());
        dto.setResult(testResult.getResult());
        dto.setInterpretation(testResult.getInterpretation());
        dto.setReferenceRange(testResult.getReferenceRange());
        dto.setUnit(testResult.getUnit());
        dto.setResultStatus(testResult.getResultStatus().name());
        dto.setFileName(testResult.getFileName());
        dto.setIsApproved(testResult.getIsApproved());
        dto.setApprovedAt(testResult.getApprovedAt());
        dto.setCreatedAt(testResult.getCreatedAt());
        return dto;
    }
}
