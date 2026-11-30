
package com.frauddetection.backend.service;

import com.frauddetection.backend.model.Transaction;
import com.frauddetection.backend.model.RiskFactor;

import java.util.Optional;

public interface FraudRule {

    Optional<RiskFactor> evaluate(Transaction transaction);
}
