package com.example.lablinkBackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "lab_staff")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LabStaff {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(unique = true, nullable = false)
    private String staffNumber;

    private String department;
    private String specialization;
    private String licenseNumber;

    @OneToMany(mappedBy = "assignedTechnician")
    private Set<TestOrder> assignedTests = new HashSet<>();
}
