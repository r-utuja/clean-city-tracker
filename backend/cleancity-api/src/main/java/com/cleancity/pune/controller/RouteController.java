package com.cleancity.pune.controller;

import com.cleancity.pune.dsa.graph.DijkstraRouteService;
import com.cleancity.pune.dto.request.OptimizeRouteRequest;
import com.cleancity.pune.dto.response.RouteResponse;
import com.cleancity.pune.entity.CleanupTeam;
import com.cleancity.pune.exception.ResourceNotFoundException;
import com.cleancity.pune.repository.CleanupTeamRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/routes")
public class RouteController {
    private final DijkstraRouteService dijkstraRouteService;
    private final CleanupTeamRepository cleanupTeamRepository;

    public RouteController(DijkstraRouteService dijkstraRouteService, CleanupTeamRepository cleanupTeamRepository) {
        this.dijkstraRouteService = dijkstraRouteService;
        this.cleanupTeamRepository = cleanupTeamRepository;
    }

    @GetMapping("/team/{teamId}")
    public RouteResponse teamRoute(@PathVariable Long teamId, @RequestParam String destinationNodeKey) {
        CleanupTeam team = cleanupTeamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Cleanup team not found"));
        return dijkstraRouteService.shortestPath(team.getBaseLocation().getGraphNodeKey(), destinationNodeKey);
    }

    @PostMapping("/optimize")
    public RouteResponse optimize(@Valid @RequestBody OptimizeRouteRequest request) {
        return dijkstraRouteService.shortestPath(request.startNodeKey(), request.endNodeKey());
    }
}
