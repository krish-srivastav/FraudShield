
package com.frauddetection.backend.service.rules;

import com.frauddetection.backend.model.RiskFactor;
import com.frauddetection.backend.model.Transaction;
import com.frauddetection.backend.service.FraudRule;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Optional;

@Component
public class TransactionAmountRule implements FraudRule {

    @Override
    public Optional<RiskFactor> evaluate(Transaction transaction) {

        BigDecimal amount = transaction.getAmount();

        if (amount.compareTo(new BigDecimal("100000")) > 0) {
            return Optional.of(new RiskFactor(
                    "VERY_HIGH_AMOUNT",
                    "Very high transaction amount",
                    "Amount exceeds ₹1,00,000.",
                    50
            ));
        }

        if (amount.compareTo(new BigDecimal("50000")) > 0) {
            return Optional.of(new RiskFactor(
                    "HIGH_AMOUNT",
                    "High transaction amount",
                    "Amount exceeds ₹50,000.",
                    35
            ));
        }

        if (amount.compareTo(new BigDecimal("25000")) > 0) {
            return Optional.of(new RiskFactor(
                    "ELEVATED_AMOUNT",
                    "Elevated transaction amount",
                    "Amount exceeds ₹25,000.",
                    15
            ));
        }

        return Optional.empty();
    }
}
