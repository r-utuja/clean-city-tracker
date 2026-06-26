package com.cleancity.pune;

import com.cleancity.pune.dsa.graph.DijkstraRouteService;
import com.cleancity.pune.dsa.graph.PuneRouteGraph;
import com.cleancity.pune.dto.response.RouteResponse;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class DijkstraRouteServiceTest {
    private final DijkstraRouteService routeService = new DijkstraRouteService(new PuneRouteGraph());

    @Test
    void findsShortestPathAcrossSeededPuneGraph() {
        RouteResponse route = routeService.shortestPath("shivajinagar", "hadapsar");

        assertThat(route.path()).containsExactly("Shivajinagar", "Swargate", "Hadapsar");
        assertThat(route.totalDistanceKm()).isEqualTo(12.7);
    }

    @Test
    void findsShortestPathCaseInsensitive() {
        RouteResponse route = routeService.shortestPath("ShivajiNagar", "HadaPsar");

        assertThat(route.path()).containsExactly("Shivajinagar", "Swargate", "Hadapsar");
        assertThat(route.totalDistanceKm()).isEqualTo(12.7);
    }
}
