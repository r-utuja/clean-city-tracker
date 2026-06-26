package com.cleancity.pune.controller;

import com.cleancity.pune.dto.request.CreateComplaintRequest;
import com.cleancity.pune.dto.request.UpdateComplaintStatusRequest;
import com.cleancity.pune.dto.response.ComplaintResponse;
import com.cleancity.pune.entity.StatusHistory;
import com.cleancity.pune.enums.ComplaintStatus;
import com.cleancity.pune.service.ComplaintService;
import com.cleancity.pune.service.StatusHistoryService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {
    private final ComplaintService complaintService;
    private final StatusHistoryService statusHistoryService;

    public ComplaintController(ComplaintService complaintService, StatusHistoryService statusHistoryService) {
        this.complaintService = complaintService;
        this.statusHistoryService = statusHistoryService;
    }

    @PostMapping
    public ComplaintResponse create(@Valid @RequestBody CreateComplaintRequest request) {
        return ComplaintResponse.from(complaintService.create(request));
    }

    @GetMapping
    public List<ComplaintResponse> all(@RequestParam(required = false) String sortBy) {
        return complaintService.all(sortBy).stream().map(ComplaintResponse::from).toList();
    }

    @GetMapping("/{complaintId}")
    public ComplaintResponse get(@PathVariable Long complaintId) {
        return ComplaintResponse.from(complaintService.get(complaintId));
    }

    @GetMapping("/status/{status}")
    public List<ComplaintResponse> byStatus(@PathVariable ComplaintStatus status) {
        return complaintService.byStatus(status).stream().map(ComplaintResponse::from).toList();
    }

    @GetMapping("/ward/{wardId}")
    public List<ComplaintResponse> byWard(@PathVariable Long wardId) {
        return complaintService.byWard(wardId).stream().map(ComplaintResponse::from).toList();
    }

    @PatchMapping("/{complaintId}/status")
    public ComplaintResponse updateStatus(@PathVariable Long complaintId, @Valid @RequestBody UpdateComplaintStatusRequest request) {
        return ComplaintResponse.from(complaintService.updateStatus(complaintId, request));
    }

    @GetMapping("/{complaintId}/history")
    public List<StatusHistory> history(@PathVariable Long complaintId) {
        return statusHistoryService.historyForComplaint(complaintId);
    }
}
