
package com.frauddetection.backend.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import com.frauddetection.backend.service.WalletService;
import com.frauddetection.backend.service.WalletService.FundingResult;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class WalletController {

    private final WalletService walletService;

    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }

    // Customer can see only their own wallet.
    @GetMapping("/api/customer/wallet")
    public ResponseEntity<?> getMyWallet(
            Authentication authentication) {

        try {
            return ResponseEntity.ok(
                    walletService.getCustomerWallet(
                            authentication.getName()
                    )
            );

        } catch (EmptyResultDataAccessException exception) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("error", "No wallet is registered for this customer.")
            );
        }
    }

    // Customer can see only their own wallet ledger.
    @GetMapping("/api/customer/wallet/transactions")
    public List<Map<String, Object>> getMyWalletTransactions(
            Authentication authentication) {

        return walletService.getCustomerLedger(
                authentication.getName()
        );
    }

    // Only an authorised administrator can fund a sandbox wallet.
    @PostMapping("/api/admin/wallets/{walletId}/fund")
    public ResponseEntity<?> fundWallet(
            @PathVariable long walletId,
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @RequestBody FundingRequest request,
            Authentication authentication) {

        if (request == null || request.amount() == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Funding amount is required.")
            );
        }

        try {
            FundingResult result = walletService.fundWallet(
                    walletId,
                    request.amount(),
                    idempotencyKey,
                    authentication.getName()
            );

            HttpStatus status = result.replayed()
                    ? HttpStatus.OK
                    : HttpStatus.CREATED;

            return ResponseEntity.status(status).body(
                    Map.of(
                            "message", result.replayed()
                                    ? "Previously completed funding request returned."
                                    : "Sandbox wallet funded successfully.",
                            "walletId", result.walletId(),
                            "walletReference", result.walletReference(),
                            "currency", result.currency(),
                            "fundedAmount", result.amount(),
                            "balanceAfter", result.balanceAfter(),
                            "entryReference", result.entryReference(),
                            "replayed", result.replayed()
                    )
            );

        } catch (IllegalArgumentException exception) {

            return ResponseEntity.badRequest().body(
                    Map.of("error", exception.getMessage())
            );

        } catch (EmptyResultDataAccessException exception) {

            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("error", "Wallet or administrator account was not found.")
            );

        } catch (IllegalStateException exception) {

            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("error", exception.getMessage())
            );

        } catch (DataIntegrityViolationException exception) {

            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                    Map.of("error",
                            "Funding reference already exists or violates a database constraint.")
            );
        }
    }

    public record FundingRequest(BigDecimal amount) {
    }
}
