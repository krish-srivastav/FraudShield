
package com.frauddetection.backend.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminAccountInitializer implements ApplicationRunner {

    private static final Logger logger =
            LoggerFactory.getLogger(AdminAccountInitializer.class);

    private final JdbcTemplate jdbcTemplate;
    private final PasswordEncoder passwordEncoder;

    public AdminAccountInitializer(
            JdbcTemplate jdbcTemplate,
            PasswordEncoder passwordEncoder) {

        this.jdbcTemplate = jdbcTemplate;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {

        String username =
                System.getenv("FRAUDSHIELD_ADMIN_USERNAME");

        String email =
                System.getenv("FRAUDSHIELD_ADMIN_EMAIL");

        String password =
                System.getenv("FRAUDSHIELD_ADMIN_PASSWORD");

        if (username == null || username.isBlank()
                || email == null || email.isBlank()
                || password == null || password.isBlank()) {

            logger.info(
                "Admin bootstrap skipped: credentials not configured."
            );

            return;
        }

        Integer existing = jdbcTemplate.queryForObject(
            """
            SELECT COUNT(*) FROM users
            WHERE username = ? OR email = ?
            """,
            Integer.class,
            username,
            email
        );

        if (existing != null && existing > 0) {
            logger.info(
                "An account with the supplied username or email already exists."
            );
            return;
        }

        String hashedPassword =
                passwordEncoder.encode(password);

        jdbcTemplate.update(
            """
            INSERT INTO users
                (username, email, password_hash, role, enabled)
            VALUES (?, ?, ?, 'ROLE_ADMIN', TRUE)
            """,
            username,
            email,
            hashedPassword
        );

        logger.info(
            "Initial administrator account created successfully."
        );
    }
}
