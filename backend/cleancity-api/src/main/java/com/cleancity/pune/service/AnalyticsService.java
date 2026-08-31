package com.cleancity.pune.service;

import com.cleancity.pune.dto.response.AnalyticsResponse;
import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.enums.ComplaintStatus;
import com.cleancity.pune.repository.ComplaintRepository;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {
    private final ComplaintRepository complaintRepository;

    public AnalyticsService(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    public AnalyticsResponse getAnalytics() {
        List<Complaint> all = complaintRepository.findAll();

        long total = all.size();
        long pending = all.stream().filter(c -> c.getStatus() == ComplaintStatus.PENDING).count();
        long assigned = all.stream().filter(c -> c.getStatus() == ComplaintStatus.ASSIGNED).count();
        long inProgress = all.stream().filter(c -> c.getStatus() == ComplaintStatus.IN_PROGRESS).count();
        long resolved = all.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count();
        long escalated = all.stream().filter(c -> c.getStatus() == ComplaintStatus.ESCALATED).count();

        Map<String, Long> byWard = all.stream()
                .collect(Collectors.groupingBy(c -> c.getWard().getName(), Collectors.counting()));

        Map<String, Long> byIssueType = all.stream()
                .collect(Collectors.groupingBy(c -> c.getIssueType().name(), Collectors.counting()));

        Map<Integer, Long> bySeverity = all.stream()
                .collect(Collectors.groupingBy(Complaint::getSeverity, Collectors.counting()));

        DateTimeFormatter monthFmt = DateTimeFormatter.ofPattern("yyyy-MM");
        Map<String, Long> byMonth = all.stream()
                .collect(Collectors.groupingBy(
                        c -> c.getCreatedAt().format(monthFmt),
                        TreeMap::new,
                        Collectors.counting()
                ));

        double avgResolution = all.stream()
                .filter(c -> c.getStatus() == ComplaintStatus.RESOLVED && c.getUpdatedAt() != null)
                .mapToLong(c -> Duration.between(c.getCreatedAt(), c.getUpdatedAt()).toHours())
                .average()
                .orElse(0.0);

        long aiAnalyzed = all.stream().filter(c -> c.getAiSeverity() != null && c.getAiSeverity() > 0).count();

        return new AnalyticsResponse(
                total, pending, assigned, inProgress, resolved, escalated,
                byWard, byIssueType, bySeverity, byMonth,
                Math.round(avgResolution * 10.0) / 10.0,
                aiAnalyzed
        );
    }
}
