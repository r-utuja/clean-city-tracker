package com.cleancity.pune.dto.response;

import java.util.List;

public record RouteResponse(List<String> path, double totalDistanceKm) {
}
