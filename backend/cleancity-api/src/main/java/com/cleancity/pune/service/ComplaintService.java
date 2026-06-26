package com.cleancity.pune.service;

import com.cleancity.pune.dsa.lookup.ComplaintLookupCache;
import com.cleancity.pune.dsa.sorting.ComplaintSortingService;
import com.cleancity.pune.dto.request.CreateComplaintRequest;
import com.cleancity.pune.dto.request.UpdateComplaintStatusRequest;
import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.entity.Location;
import com.cleancity.pune.entity.User;
import com.cleancity.pune.entity.Ward;
import com.cleancity.pune.enums.ComplaintStatus;
import com.cleancity.pune.exception.InvalidStatusTransitionException;
import com.cleancity.pune.exception.ResourceNotFoundException;
import com.cleancity.pune.repository.ComplaintRepository;
import com.cleancity.pune.repository.LocationRepository;
import com.cleancity.pune.repository.UserRepository;
import com.cleancity.pune.repository.WardRepository;
import com.cleancity.pune.entity.Assignment;
import com.cleancity.pune.entity.CleanupTeam;
import com.cleancity.pune.enums.TeamStatus;
import com.cleancity.pune.repository.AssignmentRepository;
import com.cleancity.pune.repository.CleanupTeamRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ComplaintService {
    private static final Map<ComplaintStatus, Set<ComplaintStatus>> ALLOWED_TRANSITIONS = Map.of(
            ComplaintStatus.PENDING, Set.of(ComplaintStatus.ASSIGNED, ComplaintStatus.ESCALATED),
            ComplaintStatus.ASSIGNED, Set.of(ComplaintStatus.IN_PROGRESS, ComplaintStatus.ESCALATED),
            ComplaintStatus.IN_PROGRESS, Set.of(ComplaintStatus.RESOLVED, ComplaintStatus.ESCALATED),
            ComplaintStatus.ESCALATED, Set.of(ComplaintStatus.ASSIGNED, ComplaintStatus.IN_PROGRESS, ComplaintStatus.RESOLVED)
    );

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final WardRepository wardRepository;
    private final LocationRepository locationRepository;
    private final StatusHistoryService statusHistoryService;
    private final ComplaintSortingService sortingService;
    private final ComplaintLookupCache lookupCache;
    private final AssignmentRepository assignmentRepository;
    private final CleanupTeamRepository cleanupTeamRepository;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            UserRepository userRepository,
            WardRepository wardRepository,
            LocationRepository locationRepository,
            StatusHistoryService statusHistoryService,
            ComplaintSortingService sortingService,
            ComplaintLookupCache lookupCache,
            AssignmentRepository assignmentRepository,
            CleanupTeamRepository cleanupTeamRepository
    ) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.wardRepository = wardRepository;
        this.locationRepository = locationRepository;
        this.statusHistoryService = statusHistoryService;
        this.sortingService = sortingService;
        this.lookupCache = lookupCache;
        this.assignmentRepository = assignmentRepository;
        this.cleanupTeamRepository = cleanupTeamRepository;
    }

    public Complaint create(CreateComplaintRequest request) {
        User user = userRepository.findById(request.userId())
                .orElseGet(() -> userRepository.findById(1L)
                        .orElseThrow(() -> new ResourceNotFoundException("Default citizen user (ID 1) not found in database")));
        Ward ward = wardRepository.findById(request.wardId()).orElseThrow(() -> new ResourceNotFoundException("Ward not found"));
        Location location = locationRepository.findById(request.locationId()).orElseThrow(() -> new ResourceNotFoundException("Location not found"));

        Complaint complaint = new Complaint();
        complaint.setUser(user);
        complaint.setWard(ward);
        complaint.setLocation(location);
        complaint.setIssueType(request.issueType());
        complaint.setSeverity(request.severity());
        complaint.setDescription(request.description());
        Complaint saved = complaintRepository.save(complaint);
        statusHistoryService.record(saved, null, ComplaintStatus.PENDING, user);
        lookupCache.put(saved);
        return saved;
    }

    public List<Complaint> all(String sortBy) {
        List<Complaint> complaints = complaintRepository.findAll();
        lookupCache.rebuild(complaints);
        return sortingService.sort(complaints, sortBy);
    }

    public Complaint get(Long id) {
        return lookupCache.find(id).orElseGet(() -> complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found")));
    }

    public List<Complaint> byStatus(ComplaintStatus status) {
        return complaintRepository.findByStatus(status);
    }

    public List<Complaint> byWard(Long wardId) {
        return complaintRepository.findByWardId(wardId);
    }

    public List<Complaint> byCitizen(Long citizenId) {
        if (!userRepository.existsById(citizenId)) {
            // If it's a mock citizen not in DB, fall back to showing citizen 1's complaints
            return complaintRepository.findByUserId(1L);
        }
        return complaintRepository.findByUserId(citizenId);
    }

    public Complaint updateStatus(Long complaintId, UpdateComplaintStatusRequest request) {
        Complaint complaint = get(complaintId);
        ComplaintStatus oldStatus = complaint.getStatus();
        if (!ALLOWED_TRANSITIONS.getOrDefault(oldStatus, Set.of()).contains(request.status())) {
            throw new InvalidStatusTransitionException("Invalid status transition: " + oldStatus + " -> " + request.status());
        }
        User changedBy = null;
        if (request.changedByUserId() != null) {
            changedBy = userRepository.findById(request.changedByUserId())
                    .orElseGet(() -> userRepository.findById(2L).orElse(null)); // Fallback to manager User 2
        }
        complaint.setStatus(request.status());
        complaint.setUpdatedAt(LocalDateTime.now());
        Complaint saved = complaintRepository.save(complaint);
        statusHistoryService.record(saved, oldStatus, request.status(), changedBy);
        lookupCache.put(saved);

        // Update assignment lifecycle timestamps and release cleanup team
        List<Assignment> assignments = assignmentRepository.findByComplaintId(complaintId);
        if (!assignments.isEmpty()) {
            Assignment assignment = assignments.get(assignments.size() - 1);
            if (request.status() == ComplaintStatus.IN_PROGRESS) {
                assignment.setStartedAt(LocalDateTime.now());
                assignmentRepository.save(assignment);
            } else if (request.status() == ComplaintStatus.RESOLVED) {
                assignment.setCompletedAt(LocalDateTime.now());
                assignmentRepository.save(assignment);

                CleanupTeam team = assignment.getCleanupTeam();
                if (team != null) {
                    team.setStatus(TeamStatus.AVAILABLE);
                    cleanupTeamRepository.save(team);
                }
            }
        }

        return saved;
    }

    public void refreshLookupCache() {
        lookupCache.rebuild(complaintRepository.findAll());
    }
}
