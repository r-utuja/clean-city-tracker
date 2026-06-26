package com.cleancity.pune.repository;

import com.cleancity.pune.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByCleanupTeamId(Long teamId);
    List<Assignment> findByComplaintId(Long complaintId);
}
