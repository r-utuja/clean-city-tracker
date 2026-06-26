package com.cleancity.pune.service;

import com.cleancity.pune.dto.request.AssignTeamRequest;
import com.cleancity.pune.entity.Assignment;
import com.cleancity.pune.entity.CleanupTeam;
import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.entity.Manager;
import com.cleancity.pune.enums.ComplaintStatus;
import com.cleancity.pune.enums.TeamStatus;
import com.cleancity.pune.exception.ResourceNotFoundException;
import com.cleancity.pune.repository.AssignmentRepository;
import com.cleancity.pune.repository.CleanupTeamRepository;
import com.cleancity.pune.repository.ComplaintRepository;
import com.cleancity.pune.repository.ManagerRepository;
import com.cleancity.pune.dsa.lookup.ComplaintLookupCache;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AssignmentService {
    private final AssignmentRepository assignmentRepository;
    private final ManagerRepository managerRepository;
    private final CleanupTeamRepository cleanupTeamRepository;
    private final ComplaintRepository complaintRepository;
    private final StatusHistoryService statusHistoryService;
    private final ComplaintLookupCache lookupCache;

    public AssignmentService(
            AssignmentRepository assignmentRepository,
            ManagerRepository managerRepository,
            CleanupTeamRepository cleanupTeamRepository,
            ComplaintRepository complaintRepository,
            StatusHistoryService statusHistoryService,
            ComplaintLookupCache lookupCache
    ) {
        this.assignmentRepository = assignmentRepository;
        this.managerRepository = managerRepository;
        this.cleanupTeamRepository = cleanupTeamRepository;
        this.complaintRepository = complaintRepository;
        this.statusHistoryService = statusHistoryService;
        this.lookupCache = lookupCache;
    }

    public Assignment assign(AssignTeamRequest request) {
        Manager manager = managerRepository.findById(request.managerId()).orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
        CleanupTeam team = cleanupTeamRepository.findById(request.teamId()).orElseThrow(() -> new ResourceNotFoundException("Team not found"));
        Complaint complaint = complaintRepository.findById(request.complaintId()).orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

        Assignment assignment = new Assignment();
        assignment.setManager(manager);
        assignment.setCleanupTeam(team);
        assignment.setComplaint(complaint);
        assignment.setAssignedAt(LocalDateTime.now());

        ComplaintStatus oldStatus = complaint.getStatus();
        complaint.setStatus(ComplaintStatus.ASSIGNED);
        complaint.setUpdatedAt(LocalDateTime.now());
        team.setStatus(TeamStatus.ASSIGNED);
        cleanupTeamRepository.save(team);
        Complaint saved = complaintRepository.save(complaint);
        lookupCache.put(saved);
        statusHistoryService.record(saved, oldStatus, ComplaintStatus.ASSIGNED, manager.getUser());
        return assignmentRepository.save(assignment);
    }

    public List<Assignment> all() {
        return assignmentRepository.findAll();
    }

    public List<Assignment> byTeam(Long teamId) {
        return assignmentRepository.findByCleanupTeamId(teamId);
    }

    public List<Assignment> byComplaint(Long complaintId) {
        return assignmentRepository.findByComplaintId(complaintId);
    }
}
