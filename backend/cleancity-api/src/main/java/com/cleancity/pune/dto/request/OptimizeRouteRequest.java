package com.cleancity.pune.dto.request;

import jakarta.validation.constraints.NotBlank;

public record OptimizeRouteRequest(@NotBlank String startNodeKey, @NotBlank String endNodeKey) {
}
