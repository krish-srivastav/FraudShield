
package com.frauddetection.backend.model;

import java.util.List;

public class FraudAnalysis {

    private final int riskScore;
    private final String severity;
    private final String decision;
    private final List<RiskFactor> riskFactors;

    public FraudAnalysis(int riskScore, String severity,
                         String decision,
                         List<RiskFactor> riskFactors) {

        this.riskScore = riskScore;
        this.severity = severity;
        this.decision = decision;
        this.riskFactors = List.copyOf(riskFactors);
    }

    public int getRiskScore() {
        return riskScore;
    }

    public String getSeverity() {
        return severity;
    }

    public String getDecision() {
        return decision;
    }

    public List<RiskFactor> getRiskFactors() {
        return riskFactors;
    }

    public String getMessage() {
        return switch (decision) {
            case "HIGH_RISK" ->
                    "High-risk transaction detected.";
            case "REVIEW" ->
                    "Transaction requires analyst review.";
            default ->
                    "No configured risk indicators were triggered.";
        };
    }
}
