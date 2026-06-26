package com.cleancity.pune.dto.request;

import jakarta.validation.constraints.NotNull;

public record SupportComplaintRequest(@NotNull Long userId) {
}
