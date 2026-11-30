
package com.frauddetection.backend.service;

import com.frauddetection.backend.model.FraudAnalysis;
import com.frauddetection.backend.model.RiskFactor;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public abstract class BaseFraudDetector implements FraudDetector {

    protected FraudAnalysis buildAnalysis(
            List<RiskFactor> riskFactors) {

        int totalScore = riskFactors.stream()
                .mapToInt(RiskFactor::getPoints)
                .sum();

        int riskScore = Math.min(totalScore, 100);

        String severity;
        String decision;

        if (riskScore >= 60) {
            severity = "HIGH";
            decision = "HIGH_RISK";
        } else if (riskScore >= 30) {
            severity = "MEDIUM";
            decision = "REVIEW";
        } else {
            severity = "LOW";
            decision = "SAFE";
        }

        List<RiskFactor> sortedFactors =
                new ArrayList<>(riskFactors);

        sortedFactors.sort(
                Comparator.comparingInt(RiskFactor::getPoints)
                        .reversed()
        );

        return new FraudAnalysis(
                riskScore,
                severity,
                decision,
                sortedFactors
        );
    }
}
