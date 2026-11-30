
package com.frauddetection.backend.service.rules;

import com.frauddetection.backend.model.RiskFactor;
import com.frauddetection.backend.model.Transaction;
import com.frauddetection.backend.service.FraudRule;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Locale;
import java.util.Optional;

@Component
public class LargeCashWithdrawalRule implements FraudRule {

    private static final BigDecimal CASH_THRESHOLD =
            new BigDecimal("25000.00");

    @Override
    public Optional<RiskFactor> evaluate(Transaction transaction) {

        String type = transaction.getType()
                .trim()
                .toUpperCase(Locale.ROOT);

        boolean cashWithdrawal = type.equals("CASH_WITHDRAWAL");

        boolean highAmount = transaction.getAmount()
                .compareTo(CASH_THRESHOLD) > 0;

        if (cashWithdrawal && highAmount) {
            return Optional.of(new RiskFactor(
                    "LARGE_CASH_WITHDRAWAL",
                    "Large cash withdrawal",
                    "Cash withdrawal exceeds ₹25,000.",
                    20
            ));
        }

        return Optional.empty();
    }
}
