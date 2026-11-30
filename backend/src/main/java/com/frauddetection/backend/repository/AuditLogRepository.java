
package com.frauddetection.backend.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class AuditLogRepository {

    private final JdbcTemplate jdbcTemplate;

    public AuditLogRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void save(
            long transactionId,
            String eventType,
            String details,
            String threadName) {

        String sql = """
            INSERT INTO audit_logs
            (transaction_id, event_type, details, thread_name)
            VALUES (?, ?, ?, ?)
            """;

        jdbcTemplate.update(
                sql,
                transactionId,
                eventType,
                details,
                threadName
        );
    }

    // All audit events, newest first.
    public List<Map<String, Object>> findAll() {

        String sql = """
            SELECT
                id,
                transaction_id,
                event_type,
                details,
                thread_name,
                created_at
            FROM audit_logs
            ORDER BY id DESC
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // Audit history belonging to one transaction.
    public List<Map<String, Object>> findByTransactionId(
            long transactionId) {

        String sql = """
            SELECT
                id,
                transaction_id,
                event_type,
                details,
                thread_name,
                created_at
            FROM audit_logs
            WHERE transaction_id = ?
            ORDER BY id DESC
            """;

        return jdbcTemplate.queryForList(sql, transactionId);
    }
}
