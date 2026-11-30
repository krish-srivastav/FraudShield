
package com.frauddetection.backend.service.rules;

import com.frauddetection.backend.model.RiskFactor;
import com.frauddetection.backend.model.Transaction;
import com.frauddetection.backend.service.FraudRule;

import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Set;
import java.util.Optional;

@Component
public class RiskyTransactionTypeRule implements FraudRule {

    private static final Set<String> HIGHER_EXPOSURE_TYPES = Set.of(
            "CASH_WITHDRAWAL",
            "INTERNATIONAL_TRANSFER",
            "CARD_NOT_PRESENT"
    );

    @Override
    public Optional<RiskFactor> evaluate(Transaction transaction) {

        String type = transaction.getType()
                .trim()
                .toUpperCase(Locale.ROOT);

        if (HIGHER_EXPOSURE_TYPES.contains(type)) {
            return Optional.of(new RiskFactor(
                    "HIGHER_EXPOSURE_TYPE",
                    "Higher-exposure transaction type",
                    "Transaction belongs to a configured higher-exposure category.",
                    25
            ));
        }

        return Optional.empty();
    }
}
