package com.cleancity.pune.dto.response;

import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.enums.ComplaintStatus;
import com.cleancity.pune.enums.IssueType;

import java.time.LocalDateTime;

public record ComplaintResponse(
        Long id,
        String citizenName,
        String wardName,
        String locationName,
        IssueType issueType,
        int severity,
        String description,
        ComplaintStatus status,
        int supportCount,
        LocalDateTime createdAt
) {
    public static ComplaintResponse from(Complaint complaint) {
        return new ComplaintResponse(
                complaint.getId(),
                complaint.getUser().getName(),
                complaint.getWard().getName(),
                complaint.getLocation().getName(),
                complaint.getIssueType(),
                complaint.getSeverity(),
                complaint.getDescription(),
                complaint.getStatus(),
                complaint.getSupportCount(),
                complaint.getCreatedAt()
        );
    }
}
