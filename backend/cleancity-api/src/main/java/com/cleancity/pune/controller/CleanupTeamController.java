package com.cleancity.pune.controller;

import com.cleancity.pune.entity.CleanupTeam;
import com.cleancity.pune.enums.TeamStatus;
import com.cleancity.pune.service.CleanupTeamService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams")
public class CleanupTeamController {
    private final CleanupTeamService cleanupTeamService;

    public CleanupTeamController(CleanupTeamService cleanupTeamService) {
        this.cleanupTeamService = cleanupTeamService;
    }

    @GetMapping
    public List<CleanupTeam> all() {
        return cleanupTeamService.all();
    }

    @GetMapping("/available")
    public List<CleanupTeam> available() {
        return cleanupTeamService.available();
    }

    @GetMapping("/{teamId}")
    public CleanupTeam get(@PathVariable Long teamId) {
        return cleanupTeamService.get(teamId);
    }

    @PatchMapping("/{teamId}/status")
    public CleanupTeam updateStatus(@PathVariable Long teamId, @RequestParam TeamStatus status) {
        return cleanupTeamService.updateStatus(teamId, status);
    }
}
