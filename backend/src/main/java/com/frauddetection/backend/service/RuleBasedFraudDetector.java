
package com.frauddetection.backend.service;

import com.frauddetection.backend.model.FraudAnalysis;
import com.frauddetection.backend.model.RiskFactor;
import com.frauddetection.backend.model.Transaction;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Component
public class RuleBasedFraudDetector extends BaseFraudDetector {

    private final List<FraudRule> fraudRules;

    public RuleBasedFraudDetector(List<FraudRule> fraudRules) {
        this.fraudRules = fraudRules;
    }

    @Override
    public FraudAnalysis analyze(Transaction transaction) {

        List<RiskFactor> triggeredFactors = new ArrayList<>();

        for (FraudRule rule : fraudRules) {

            Optional<RiskFactor> result =
                    rule.evaluate(transaction);

            result.ifPresent(triggeredFactors::add);
        }

        return buildAnalysis(triggeredFactors);
    }
}
