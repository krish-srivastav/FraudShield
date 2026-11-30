
package com.frauddetection.backend.controller;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Map;

import com.frauddetection.backend.service.CustomerRegistrationService;
import com.frauddetection.backend.service.CustomerRegistrationService.RegistrationResult;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final JdbcTemplate jdbcTemplate;
    private final CustomerRegistrationService registrationService;

    public AuthController(
            JdbcTemplate jdbcTemplate,
            CustomerRegistrationService registrationService) {

        this.jdbcTemplate = jdbcTemplate;
        this.registrationService = registrationService;
    }

    @GetMapping("/me")
    public Map<String, String> getCurrentUser(
            Authentication authentication) {

        String role = authentication.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .filter(authority ->
                        authority.equals("ROLE_ADMIN")
                        || authority.equals("ROLE_ANALYST")
                        || authority.equals("ROLE_CUSTOMER"))
                .findFirst()
                .orElse("UNKNOWN");

        return Map.of(
                "username", authentication.getName(),
                "role", role
        );
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(
            @RequestBody RegistrationRequest request) {

        if (request == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Registration details are required.")
            );
        }

        String username = request.username() == null
                ? "" : request.username().trim();

        String email = request.email() == null
                ? "" : request.email().trim().toLowerCase(Locale.ROOT);

        String password = request.password();

        if (!username.matches("[A-Za-z0-9._-]{4,30}")) {
            return ResponseEntity.badRequest().body(
                    Map.of("error",
                            "Username must be 4-30 characters and use letters, numbers, dots, underscores or hyphens.")
            );
        }

        if (email.length() > 255
                || !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            return ResponseEntity.badRequest().body(
                    Map.of("error", "Enter a valid email address.")
            );
        }

        if (password == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Password is required.")
            );
        }

        int passwordBytes =
                password.getBytes(StandardCharsets.UTF_8).length;

        if (passwordBytes < 14 || passwordBytes > 72) {
            return ResponseEntity.badRequest().body(
                    Map.of("error",
                            "Password must be at least 14 and at most 72 UTF-8 bytes.")
            );
        }

        Integer existing = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM users WHERE username = ? OR email = ?",
                Integer.class,
                username,
                email
        );

        if (existing != null && existing > 0) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("error",
                            "Username or email is already registered.")
            );
        }

        try {
            RegistrationResult result =
                    registrationService.registerCustomer(
                            username,
                            email,
                            password
                    );

            return ResponseEntity.status(HttpStatus.CREATED).body(
                    Map.of(
                            "message", "Customer and wallet created successfully.",
                            "customerId", String.valueOf(result.customerId()),
                            "username", result.username(),
                            "role", "ROLE_CUSTOMER",
                            "walletReference", result.walletReference(),
                            "currency", "INR",
                            "initialBalance", "0.00"
                    )
            );

        } catch (DataIntegrityViolationException exception) {

            // The registration service transaction has already rolled back.
            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("error",
                            "Username or email is already registered.")
            );
        }
    }

    public record RegistrationRequest(
            String username,
            String email,
            String password) {
    }
}
