
package com.frauddetection.backend.service;

import com.frauddetection.backend.model.FraudAnalysis;
import com.frauddetection.backend.model.Transaction;

public interface FraudDetector {

    FraudAnalysis analyze(Transaction transaction);
}
