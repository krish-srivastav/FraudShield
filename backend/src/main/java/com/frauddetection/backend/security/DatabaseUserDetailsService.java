
package com.frauddetection.backend.security;

import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import java.util.Set;

@Service
public class DatabaseUserDetailsService implements UserDetailsService {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseUserDetailsService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {

        String sql = """
            SELECT username, password_hash, role, enabled
            FROM users
            WHERE username = ?
            """;

        try {
            return jdbcTemplate.queryForObject(
                sql,
                (rs, rowNum) -> {

                    String role = rs.getString("role");

                    if (!Set.of(
        "ROLE_ADMIN",
        "ROLE_ANALYST",
        "ROLE_CUSTOMER"
).contains(role)) {
    throw new IllegalStateException("Unsupported user role");
}

                    return User.withUsername(
                            rs.getString("username"))
                        .password(rs.getString("password_hash"))
                        .authorities(role)
                        .disabled(!rs.getBoolean("enabled"))
                        .build();
                },
                username
            );

        } catch (EmptyResultDataAccessException exception) {
            throw new UsernameNotFoundException(
                "User account not found"
            );
        }
    }
}
