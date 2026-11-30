
package com.frauddetection.backend.service;

import java.sql.Statement;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomerRegistrationService {

    private final JdbcTemplate jdbcTemplate;
    private final PasswordEncoder passwordEncoder;

    public CustomerRegistrationService(
            JdbcTemplate jdbcTemplate,
            PasswordEncoder passwordEncoder) {

        this.jdbcTemplate = jdbcTemplate;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public RegistrationResult registerCustomer(
            String username,
            String email,
            String password) {

        String passwordHash = passwordEncoder.encode(password);

        // Create the customer account.
        String userSql = """
            INSERT INTO users
                (username, email, password_hash, role, enabled)
            VALUES (?, ?, ?, 'ROLE_CUSTOMER', TRUE)
            """;

        KeyHolder userKeyHolder = new GeneratedKeyHolder();

        int inserted = jdbcTemplate.update(connection -> {

            var statement = connection.prepareStatement(
                    userSql,
                    Statement.RETURN_GENERATED_KEYS
            );

            statement.setString(1, username);
            statement.setString(2, email);
            statement.setString(3, passwordHash);

            return statement;

        }, userKeyHolder);

        if (inserted != 1 || userKeyHolder.getKey() == null) {
            throw new IllegalStateException(
                    "Customer account could not be created."
            );
        }

        long customerId = userKeyHolder.getKey().longValue();

        // Generate a unique wallet reference.
        String walletReference = UUID.randomUUID().toString();

        // Create an empty INR wallet for the new customer.
        String walletSql = """
            INSERT INTO wallets
                (customer_id, wallet_reference, currency,
                 available_balance, status)
            VALUES (?, ?, 'INR', 0.00, 'ACTIVE')
            """;

        jdbcTemplate.update(
                walletSql,
                customerId,
                walletReference
        );

        return new RegistrationResult(
                customerId,
                username,
                walletReference
        );
    }

    public record RegistrationResult(
            long customerId,
            String username,
            String walletReference) {
    }
}
