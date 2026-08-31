package com.cleancity.pune.dto.response;

import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.enums.ComplaintStatus;
import com.cleancity.pune.enums.IssueType;

import java.time.LocalDateTime;

public record ComplaintResponse(
        Long id,
        String citizenName,
        Long userId,
        String wardName,
        String locationName,
        Double latitude,
        Double longitude,
        IssueType issueType,
        int severity,
        Integer aiSeverity,
        Double aiConfidence,
        String aiCategory,
        String imageUrl,
        String description,
        ComplaintStatus status,
        int supportCount,
        LocalDateTime createdAt
) {
    public static ComplaintResponse from(Complaint complaint) {
        String imageUrl = complaint.getImagePath() != null
                ? "/uploads/" + complaint.getImagePath()
                : null;
        return new ComplaintResponse(
                complaint.getId(),
                complaint.getUser().getName(),
                complaint.getUser().getId(),
                complaint.getWard().getName(),
                complaint.getLocation().getName(),
                complaint.getLatitude(),
                complaint.getLongitude(),
                complaint.getIssueType(),
                complaint.getSeverity(),
                complaint.getAiSeverity(),
                complaint.getAiConfidence(),
                complaint.getAiCategory(),
                imageUrl,
                complaint.getDescription(),
                complaint.getStatus(),
                complaint.getSupportCount(),
                complaint.getCreatedAt()
        );
    }
}
