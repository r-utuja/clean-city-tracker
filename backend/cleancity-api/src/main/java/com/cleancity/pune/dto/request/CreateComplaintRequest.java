package com.cleancity.pune.dto.request;

import com.cleancity.pune.enums.IssueType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateComplaintRequest(
        @NotNull Long userId,
        @NotNull Long wardId,
        @NotNull Long locationId,
        @NotNull IssueType issueType,
        @Min(1) @Max(5) int severity,
        @NotBlank String description,
        Double latitude,
        Double longitude
) {
}
