package com.cleancity.pune.dto.request;

import com.cleancity.pune.enums.ComplaintStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateComplaintStatusRequest(@NotNull ComplaintStatus status, Long changedByUserId) {
}
