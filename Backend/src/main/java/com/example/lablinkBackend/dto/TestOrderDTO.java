package com.example.lablinkBackend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TestOrderDTO {
    private Long id;
    private String orderNumber;
    private Long patientId;
    private String patientName;
    private Long assignedTechnicianId;
    private String technicianName;
    private String testType;
    private String status;
    private String priority;
    private String notes;
    private LocalDateTime scheduledDate;
    private LocalDateTime completedDate;
    private LocalDateTime createdAt;
}
