
package com.frauddetection.backend.repository;

import com.frauddetection.backend.model.Transaction;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.Statement;
import java.util.List;
import java.util.Map;

@Repository
public class TransactionRepository {

    private final JdbcTemplate jdbcTemplate;

    public TransactionRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // Existing admin/analyst transaction insertion.
    public long save(Transaction transaction, String status) {
        String sql = """
            INSERT INTO transactions
            (amount, type, location, status)
            VALUES (?, ?, ?, ?)
            """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        int inserted = jdbcTemplate.update(connection -> {
            var ps = connection.prepareStatement(
                    sql, Statement.RETURN_GENERATED_KEYS);

            ps.setBigDecimal(1, transaction.getAmount());
            ps.setString(2, transaction.getType());
            ps.setString(3, transaction.getLocation());
            ps.setString(4, status);

            return ps;
        }, keyHolder);

        if (inserted != 1 || keyHolder.getKey() == null) {
            throw new IllegalStateException(
                    "Could not save transaction.");
        }

        return keyHolder.getKey().longValue();
    }

    // Customer insertion: ownership is derived from the authenticated username.
    public long saveForCustomer(
            Transaction transaction,
            String status,
            String username) {

        String sql = """
            INSERT INTO transactions
                (customer_id, amount, type, location, status)
            SELECT id, ?, ?, ?, ?
            FROM users
            WHERE username = ?
              AND role = 'ROLE_CUSTOMER'
              AND enabled = TRUE
            """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        int inserted = jdbcTemplate.update(connection -> {
            var ps = connection.prepareStatement(
                    sql, Statement.RETURN_GENERATED_KEYS);

            ps.setBigDecimal(1, transaction.getAmount());
            ps.setString(2, transaction.getType());
            ps.setString(3, transaction.getLocation());
            ps.setString(4, status);
            ps.setString(5, username);

            return ps;
        }, keyHolder);

        if (inserted != 1 || keyHolder.getKey() == null) {
            throw new IllegalStateException(
                    "Could not save transaction for this customer.");
        }

        return keyHolder.getKey().longValue();
    }

    // System-wide history for authorised admin/analyst users.
    public List<Map<String, Object>> findAll() {
        String sql = """
            SELECT
                t.id,
                t.customer_id,
                u.username AS customer_username,
                t.amount,
                t.type,
                t.location,
                t.status,
                t.created_at
            FROM transactions t
            LEFT JOIN users u ON t.customer_id = u.id
            ORDER BY t.id DESC
            """;

        return jdbcTemplate.queryForList(sql);
    }

    // Only the authenticated customer's own history.
    public List<Map<String, Object>> findByCustomerUsername(
            String username) {

        String sql = """
            SELECT
                t.id,
                t.amount,
                t.type,
                t.location,
                t.status,
                t.created_at
            FROM transactions t
            INNER JOIN users u ON t.customer_id = u.id
            WHERE u.username = ?
              AND u.role = 'ROLE_CUSTOMER'
            ORDER BY t.id DESC
            """;

        return jdbcTemplate.queryForList(sql, username);
    }
}
