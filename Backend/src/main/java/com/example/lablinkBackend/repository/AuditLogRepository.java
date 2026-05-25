package com.example.lablinkBackend.repository;

import com.example.lablinkBackend.model.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findByUserId(Long userId);
    List<AuditLog> findByAction(AuditLog.ActionType action);
    List<AuditLog> findByTimestampBetween(LocalDateTime start, LocalDateTime end);
}
