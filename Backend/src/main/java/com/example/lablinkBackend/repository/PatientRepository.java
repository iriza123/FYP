package com.example.lablinkBackend.repository;

import com.example.lablinkBackend.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    Optional<Patient> findByPatientNumber(String patientNumber);
    Optional<Patient> findByUserId(Long userId);
    Boolean existsByPatientNumber(String patientNumber);
}
