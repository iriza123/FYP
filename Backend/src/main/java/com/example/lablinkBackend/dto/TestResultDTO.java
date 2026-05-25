package com.example.lablinkBackend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TestResultDTO {
    private Long id;
    private Long testOrderId;
    private String orderNumber;
    private String testName;
    private String result;
    private String interpretation;
    private String referenceRange;
    private String unit;
    private String resultStatus;
    private String fileName;
    private Boolean isApproved;
    private LocalDateTime approvedAt;
    private LocalDateTime createdAt;
}
