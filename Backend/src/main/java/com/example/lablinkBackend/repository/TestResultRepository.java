package com.example.lablinkBackend.repository;

import com.example.lablinkBackend.model.TestResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TestResultRepository extends JpaRepository<TestResult, Long> {
    List<TestResult> findByTestOrderId(Long testOrderId);
    List<TestResult> findByIsApproved(Boolean isApproved);
}
