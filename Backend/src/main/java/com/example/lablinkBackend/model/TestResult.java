package com.example.lablinkBackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "test_results")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TestResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "test_order_id", nullable = false)
    private TestOrder testOrder;

    @Column(nullable = false)
    private String testName;

    @Column(length = 5000)
    private String result;

    @Column(length = 2000)
    private String interpretation;

    private String referenceRange;
    private String unit;

    @Enumerated(EnumType.STRING)
    private ResultStatus resultStatus = ResultStatus.NORMAL;

    private String filePath;
    private String fileName;
    private String fileType;

    private Boolean isApproved = false;
    private Long approvedBy;
    private LocalDateTime approvedAt;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum ResultStatus {
        NORMAL, ABNORMAL, CRITICAL, PENDING_REVIEW, REJECTED
    }
}
