package com.example.lablinkBackend.repository;

import com.example.lablinkBackend.model.LabStaff;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LabStaffRepository extends JpaRepository<LabStaff, Long> {
    Optional<LabStaff> findByStaffNumber(String staffNumber);
    Optional<LabStaff> findByUserId(Long userId);
}
