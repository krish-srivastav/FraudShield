
package com.frauddetection.backend.model;

public class RiskFactor {

    private final String code;
    private final String title;
    private final String description;
    private final int points;

    public RiskFactor(String code, String title,
                      String description, int points) {
        this.code = code;
        this.title = title;
        this.description = description;
        this.points = points;
    }

    public String getCode() {
        return code;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public int getPoints() {
        return points;
    }
}
