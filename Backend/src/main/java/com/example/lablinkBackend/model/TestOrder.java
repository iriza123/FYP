package com.example.lablinkBackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "test_orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TestOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String orderNumber;

    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne
    @JoinColumn(name = "assigned_technician_id")
    private LabStaff assignedTechnician;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TestType testType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TestStatus status = TestStatus.PENDING;

    @Enumerated(EnumType.STRING)
    private Priority priority = Priority.NORMAL;

    @Column(length = 1000)
    private String notes;

    private LocalDateTime scheduledDate;
    private LocalDateTime completedDate;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "testOrder", cascade = CascadeType.ALL)
    private Set<TestResult> testResults = new HashSet<>();

    public enum TestType {
        BLOOD_TEST, URINE_TEST, XRAY, CT_SCAN, MRI, ULTRASOUND, ECG, BIOPSY, CULTURE, OTHER
    }

    public enum TestStatus {
        PENDING, SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED, REJECTED
    }

    public enum Priority {
        LOW, NORMAL, HIGH, URGENT
    }
}