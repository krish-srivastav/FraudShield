
package com.frauddetection.backend.model;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public class Transaction {

    private Long id;

    @NotNull(message = "Transaction amount is required")
    @Positive(message = "Transaction amount must be greater than zero")
    @Digits(
        integer = 10,
        fraction = 2,
        message = "Amount can have up to 10 integer digits and 2 decimal places"
    )
    private BigDecimal amount;

    @NotBlank(message = "Transaction type is required")
    private String type;

    @NotBlank(message = "Transaction location is required")
    private String location;

    public Transaction() {
    }

    public Transaction(Long id, BigDecimal amount,
                       String type, String location) {
        this.id = id;
        this.amount = amount;
        this.type = type;
        this.location = location;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }
}
