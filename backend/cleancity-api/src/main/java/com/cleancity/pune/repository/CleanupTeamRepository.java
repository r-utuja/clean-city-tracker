package com.cleancity.pune.repository;

import com.cleancity.pune.entity.CleanupTeam;
import com.cleancity.pune.enums.TeamStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CleanupTeamRepository extends JpaRepository<CleanupTeam, Long> {
    List<CleanupTeam> findByStatus(TeamStatus status);
}
