package com.cleancity.pune.dto.request;

import jakarta.validation.constraints.NotNull;

public record AssignTeamRequest(@NotNull Long managerId, @NotNull Long teamId, @NotNull Long complaintId) {
}
