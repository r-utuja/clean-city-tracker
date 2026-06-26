package com.cleancity.pune.service;

import com.cleancity.pune.entity.CleanupTeam;
import com.cleancity.pune.enums.TeamStatus;
import com.cleancity.pune.exception.ResourceNotFoundException;
import com.cleancity.pune.repository.CleanupTeamRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CleanupTeamService {
    private final CleanupTeamRepository cleanupTeamRepository;

    public CleanupTeamService(CleanupTeamRepository cleanupTeamRepository) {
        this.cleanupTeamRepository = cleanupTeamRepository;
    }

    public List<CleanupTeam> all() {
        return cleanupTeamRepository.findAll();
    }

    public List<CleanupTeam> available() {
        return cleanupTeamRepository.findByStatus(TeamStatus.AVAILABLE);
    }

    public CleanupTeam get(Long id) {
        return cleanupTeamRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Cleanup team not found"));
    }

    public CleanupTeam updateStatus(Long id, TeamStatus status) {
        CleanupTeam team = get(id);
        team.setStatus(status);
        return cleanupTeamRepository.save(team);
    }
}
