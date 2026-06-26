package com.cleancity.pune.controller;

import com.cleancity.pune.dto.request.AssignTeamRequest;
import com.cleancity.pune.dto.response.AssignmentResponse;
import com.cleancity.pune.service.AssignmentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {
    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @PostMapping
    public AssignmentResponse assign(@Valid @RequestBody AssignTeamRequest request) {
        return AssignmentResponse.from(assignmentService.assign(request));
    }

    @GetMapping
    public List<AssignmentResponse> all() {
        return assignmentService.all().stream().map(AssignmentResponse::from).toList();
    }

    @GetMapping("/team/{teamId}")
    public List<AssignmentResponse> byTeam(@PathVariable Long teamId) {
        return assignmentService.byTeam(teamId).stream().map(AssignmentResponse::from).toList();
    }

    @GetMapping("/complaint/{complaintId}")
    public List<AssignmentResponse> byComplaint(@PathVariable Long complaintId) {
        return assignmentService.byComplaint(complaintId).stream().map(AssignmentResponse::from).toList();
    }
}
