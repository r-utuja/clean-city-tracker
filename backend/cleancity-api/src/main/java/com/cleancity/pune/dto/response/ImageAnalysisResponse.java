package com.cleancity.pune.dto.response;

import java.util.List;

public record ImageAnalysisResponse(
    int aiSeverity,
    double confidence,
    String category,
    String categoryKey,
    List<DetectedLabel> detectedLabels
) {
    public record DetectedLabel(String label, double confidence) {}
}
