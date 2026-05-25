package com.example.lablinkBackend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "patients")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Patient {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(unique = true, nullable = false)
    private String patientNumber;

    private LocalDate dateOfBirth;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    private String address;
    private String city;
    private String country;

    @Column(length = 2000)
    private String medicalHistory;

    @Column(length = 1000)
    private String allergies;

    private String insuranceProvider;
    private String insuranceNumber;

    private String emergencyContactName;
    private String emergencyContactPhone;
    private String emergencyContactRelation;

    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    private Set<TestOrder> testOrders = new HashSet<>();

    @OneToMany(mappedBy = "patient", cascade = CascadeType.ALL)
    private Set<Appointment> appointments = new HashSet<>();

    public enum Gender {
        MALE, FEMALE, OTHER
    }
}
