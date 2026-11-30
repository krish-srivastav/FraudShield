
package com.frauddetection.backend.service;

import com.frauddetection.backend.repository.AuditLogRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.DisposableBean;
import org.springframework.stereotype.Service;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class FraudAuditService implements DisposableBean {

    private static final Logger logger =
            LoggerFactory.getLogger(FraudAuditService.class);

    private final ExecutorService executor =
            Executors.newFixedThreadPool(3);

    private final AtomicInteger auditCount =
            new AtomicInteger(0);

    private final AuditLogRepository auditLogRepository;

    public FraudAuditService(
            AuditLogRepository auditLogRepository) {

        this.auditLogRepository = auditLogRepository;
    }

    public void auditTransaction(
            long transactionId,
            String status) {

        executor.submit(() -> {

            String threadName =
                    Thread.currentThread().getName();

            String details =
                    "Transaction analysis completed. Status: " + status;

            try {

                auditLogRepository.save(
                        transactionId,
                        "TRANSACTION_ANALYZED",
                        details,
                        threadName
                );

                int currentCount = auditCount.incrementAndGet();

                logger.info(
                        "Audit persisted. Transaction ID: {}, Status: {}, Audit Number: {}, Thread: {}",
                        transactionId,
                        status,
                        currentCount,
                        threadName
                );

            } catch (Exception exception) {

                logger.error(
                        "Failed to persist audit for transaction ID: {}",
                        transactionId,
                        exception
                );
            }
        });
    }

    public int getAuditCount() {
        return auditCount.get();
    }

    @Override
    public void destroy() {
        executor.shutdown();
    }
}

