package com.cleancity.pune.dto.response;

import com.cleancity.pune.entity.Assignment;

import java.time.LocalDateTime;

public record AssignmentResponse(Long id, Long complaintId, String teamName, String managerName, LocalDateTime assignedAt) {
    public static AssignmentResponse from(Assignment assignment) {
        return new AssignmentResponse(
                assignment.getId(),
                assignment.getComplaint().getId(),
                assignment.getCleanupTeam().getName(),
                assignment.getManager().getUser().getName(),
                assignment.getAssignedAt()
        );
    }
}
