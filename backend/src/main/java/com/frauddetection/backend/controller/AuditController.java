
package com.frauddetection.backend.controller;

import com.frauddetection.backend.repository.AuditLogRepository;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit")
public class AuditController {

    private final AuditLogRepository auditLogRepository;

    public AuditController(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    // Complete audit event register.
    @GetMapping
    public List<Map<String, Object>> getAllAuditLogs() {
        return auditLogRepository.findAll();
    }

    // Audit events for an individual transaction.
    @GetMapping("/transaction/{transactionId}")
    public List<Map<String, Object>> getTransactionAuditLogs(
            @PathVariable long transactionId) {

        return auditLogRepository.findByTransactionId(transactionId);
    }
}
