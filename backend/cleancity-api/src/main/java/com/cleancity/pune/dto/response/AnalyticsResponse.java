package com.cleancity.pune.dto.response;

import java.util.Map;

public record AnalyticsResponse(
        long totalComplaints,
        long pendingCount,
        long assignedCount,
        long inProgressCount,
        long resolvedCount,
        long escalatedCount,
        Map<String, Long> complaintsByWard,
        Map<String, Long> complaintsByIssueType,
        Map<Integer, Long> severityDistribution,
        Map<String, Long> complaintsByMonth,
        double avgResolutionHours,
        long aiAnalyzedCount
) {}
