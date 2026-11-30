
package com.frauddetection.backend.controller;

import com.frauddetection.backend.model.Transaction;
import com.frauddetection.backend.model.FraudAnalysis;

import com.frauddetection.backend.service.FraudDetector;
import com.frauddetection.backend.service.FraudAuditService;
import com.frauddetection.backend.repository.TransactionRepository;

import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final FraudDetector fraudDetector;
    private final TransactionRepository transactionRepository;
    private final FraudAuditService fraudAuditService;

    public TransactionController(
            FraudDetector fraudDetector,
            TransactionRepository transactionRepository,
            FraudAuditService fraudAuditService) {

        this.fraudDetector = fraudDetector;
        this.transactionRepository = transactionRepository;
        this.fraudAuditService = fraudAuditService;
    }

    @PostMapping("/check")
    public Map<String, Object> checkTransaction(
            @Valid @RequestBody Transaction transaction) {

        FraudAnalysis analysis =
                fraudDetector.analyze(transaction);

        String status = analysis.getDecision();

        long id = transactionRepository.save(
                transaction,
                status
        );

        fraudAuditService.auditTransaction(id, status);

        return Map.of(
                "id", id,
                "amount", transaction.getAmount(),
                "type", transaction.getType(),
                "location", transaction.getLocation(),
                "status", status,
                "decision", analysis.getDecision(),
                "riskScore", analysis.getRiskScore(),
                "severity", analysis.getSeverity(),
                "riskFactors", analysis.getRiskFactors(),
                "message", analysis.getMessage()
        );
    }

    @GetMapping
    public List<Map<String, Object>> getAllTransactions() {
        return transactionRepository.findAll();
    }
}
