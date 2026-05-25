package com.example.lablinkBackend.service;

import com.example.lablinkBackend.model.AuditLog;
import com.example.lablinkBackend.model.User;
import com.example.lablinkBackend.repository.AuditLogRepository;
import com.example.lablinkBackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    @Transactional
    public void logAction(Long userId, String action, String entityType, Long entityId, String details) {
        User user = userRepository.findById(userId).orElse(null);

        AuditLog auditLog = new AuditLog();
        auditLog.setUser(user);
        auditLog.setAction(AuditLog.ActionType.valueOf(action));
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setDetails(details);

        auditLogRepository.save(auditLog);
    }

    public List<AuditLog> getUserAuditLogs(Long userId) {
        return auditLogRepository.findByUserId(userId);
    }

    public List<AuditLog> getAuditLogsByDateRange(LocalDateTime start, LocalDateTime end) {
        return auditLogRepository.findByTimestampBetween(start, end);
    }

    public List<AuditLog> getAllAuditLogs() {
        return auditLogRepository.findAll();
    }
}
