
package com.frauddetection.backend.service;

import java.math.BigDecimal;
import java.sql.Statement;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WalletService {

    private static final BigDecimal MAX_AMOUNT =
            new BigDecimal("9999999999999.99");

    private final JdbcTemplate jdbcTemplate;

    public WalletService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // Retrieve only the wallet belonging to the authenticated customer.
    public Map<String, Object> getCustomerWallet(String username) {

        String sql = """
            SELECT
                w.id,
                w.wallet_reference,
                w.currency,
                w.available_balance,
                w.status,
                w.created_at,
                w.updated_at
            FROM wallets w
            INNER JOIN users u ON u.id = w.customer_id
            WHERE u.username = ?
              AND u.role = 'ROLE_CUSTOMER'
              AND u.enabled = TRUE
              AND w.currency = 'INR'
            """;

        return jdbcTemplate.queryForMap(sql, username);
    }

    // Retrieve only ledger entries belonging to the authenticated customer.
    public List<Map<String, Object>> getCustomerLedger(
            String username) {

        String sql = """
            SELECT
                le.id,
                le.entry_reference,
                le.entry_type,
                le.amount,
                le.currency,
                le.balance_after,
                le.entry_reason,
                le.created_at
            FROM ledger_entries le
            INNER JOIN wallets w ON w.id = le.wallet_id
            INNER JOIN users u ON u.id = w.customer_id
            WHERE u.username = ?
              AND u.role = 'ROLE_CUSTOMER'
            ORDER BY le.id DESC
            """;

        return jdbcTemplate.queryForList(sql, username);
    }

    // Administrator-authorised sandbox funding.
    // Balance update and ledger insertion happen atomically.
    @Transactional
    public FundingResult fundWallet(
            long walletId,
            BigDecimal amount,
            String idempotencyKey,
            String adminUsername) {

        validateFundingRequest(walletId, amount, idempotencyKey);

        // Resolve the actual administrator from the database.
        Long adminId = jdbcTemplate.queryForObject(
                """
                SELECT id
                FROM users
                WHERE username = ?
                  AND role = 'ROLE_ADMIN'
                  AND enabled = TRUE
                """,
                Long.class,
                adminUsername
        );

        if (adminId == null) {
            throw new IllegalStateException(
                    "An enabled administrator is required."
            );
        }

        // Lock the wallet row to prevent concurrent balance updates.
        Map<String, Object> wallet = jdbcTemplate.queryForMap(
                """
                SELECT
                    id,
                    wallet_reference,
                    currency,
                    available_balance,
                    status
                FROM wallets
                WHERE id = ?
                FOR UPDATE
                """,
                walletId
        );

        String walletStatus = String.valueOf(wallet.get("status"));

        if (!"ACTIVE".equals(walletStatus)) {
            throw new IllegalStateException(
                    "This wallet is not active."
            );
        }

        String currency = String.valueOf(wallet.get("currency"));

        if (!"INR".equals(currency)) {
            throw new IllegalArgumentException(
                    "Only INR sandbox wallets are supported."
            );
        }

        // A deterministic ledger reference makes retries idempotent.
        String entryReference = "FUND-" + idempotencyKey;

        List<Map<String, Object>> previousEntries =
                jdbcTemplate.queryForList(
                        """
                        SELECT
                            wallet_id,
                            amount,
                            balance_after,
                            created_by_user_id
                        FROM ledger_entries
                        WHERE entry_reference = ?
                        """,
                        entryReference
                );

        // Return the original result if the exact request was already committed.
        if (!previousEntries.isEmpty()) {

            Map<String, Object> previous = previousEntries.get(0);

            long previousWalletId =
                    ((Number) previous.get("wallet_id")).longValue();

            BigDecimal previousAmount =
                    (BigDecimal) previous.get("amount");

            Object previousActor = previous.get("created_by_user_id");

            boolean sameRequest =
                    previousWalletId == walletId
                    && previousAmount.compareTo(amount) == 0
                    && previousActor != null
                    && ((Number) previousActor).longValue() == adminId;

            if (!sameRequest) {
                throw new IllegalStateException(
                        "This idempotency key was already used for another funding request."
                );
            }

            return new FundingResult(
                    walletId,
                    String.valueOf(wallet.get("wallet_reference")),
                    currency,
                    amount,
                    (BigDecimal) previous.get("balance_after"),
                    entryReference,
                    true
            );
        }

        BigDecimal currentBalance =
                (BigDecimal) wallet.get("available_balance");

        BigDecimal newBalance = currentBalance.add(amount);

        if (newBalance.compareTo(MAX_AMOUNT) > 0) {
            throw new IllegalArgumentException(
                    "The resulting wallet balance exceeds the supported limit."
            );
        }

        // Update balance while the wallet row remains locked.
        int updated = jdbcTemplate.update(
                """
                UPDATE wallets
                SET available_balance = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
                  AND status = 'ACTIVE'
                """,
                newBalance,
                walletId
        );

        if (updated != 1) {
            throw new IllegalStateException(
                    "Wallet balance could not be updated."
            );
        }

        // Record the corresponding credit in the ledger.
        String ledgerSql = """
            INSERT INTO ledger_entries (
                entry_reference,
                payment_request_id,
                wallet_id,
                entry_type,
                amount,
                currency,
                balance_after,
                entry_reason,
                created_by_user_id
            )
            VALUES (?, NULL, ?, 'CREDIT', ?, ?, ?,
                    'ADMIN_ADJUSTMENT', ?)
            """;

        KeyHolder keyHolder = new GeneratedKeyHolder();

        int inserted = jdbcTemplate.update(connection -> {

            var statement = connection.prepareStatement(
                    ledgerSql,
                    Statement.RETURN_GENERATED_KEYS
            );

            statement.setString(1, entryReference);
            statement.setLong(2, walletId);
            statement.setBigDecimal(3, amount);
            statement.setString(4, currency);
            statement.setBigDecimal(5, newBalance);
            statement.setLong(6, adminId);

            return statement;

        }, keyHolder);

        if (inserted != 1 || keyHolder.getKey() == null) {
            throw new IllegalStateException(
                    "The funding ledger entry could not be recorded."
            );
        }

        return new FundingResult(
                walletId,
                String.valueOf(wallet.get("wallet_reference")),
                currency,
                amount,
                newBalance,
                entryReference,
                false
        );
    }

    private void validateFundingRequest(
            long walletId,
            BigDecimal amount,
            String idempotencyKey) {

        if (walletId <= 0) {
            throw new IllegalArgumentException(
                    "Invalid wallet ID."
            );
        }

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Funding amount must be greater than zero."
            );
        }

        if (amount.scale() > 2 || amount.compareTo(MAX_AMOUNT) > 0) {
            throw new IllegalArgumentException(
                    "Funding amount must fit the supported two-decimal INR format."
            );
        }

        if (idempotencyKey == null ||
                !idempotencyKey.matches("[A-Za-z0-9._:-]{8,59}")) {

            throw new IllegalArgumentException(
                    "Provide an idempotency key containing 8-59 allowed characters."
            );
        }
    }

    public record FundingResult(
            long walletId,
            String walletReference,
            String currency,
            BigDecimal amount,
            BigDecimal balanceAfter,
            String entryReference,
            boolean replayed) {
    }
}
