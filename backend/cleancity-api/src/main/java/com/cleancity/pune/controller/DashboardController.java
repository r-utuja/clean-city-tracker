package com.cleancity.pune.controller;

import com.cleancity.pune.dto.response.ComplaintResponse;
import com.cleancity.pune.dto.response.DashboardComplaintResponse;
import com.cleancity.pune.enums.ComplaintStatus;
import com.cleancity.pune.service.ComplaintService;
import com.cleancity.pune.service.DashboardService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final DashboardService dashboardService;
    private final ComplaintService complaintService;

    public DashboardController(DashboardService dashboardService, ComplaintService complaintService) {
        this.dashboardService = dashboardService;
        this.complaintService = complaintService;
    }

    @GetMapping("/manager")
    public Map<String, Object> manager() {
        return Map.of(
                "priorityQueue", dashboardService.priorityQueue(),
                "wardSummary", dashboardService.wardSummary(),
                "statusSummary", dashboardService.statusSummary()
        );
    }

    @GetMapping("/citizen/{citizenId}")
    public List<ComplaintResponse> citizen(@PathVariable Long citizenId) {
        return complaintService.byCitizen(citizenId).stream().map(ComplaintResponse::from).toList();
    }

    @GetMapping("/priority-queue")
    public List<DashboardComplaintResponse> priorityQueue() {
        return dashboardService.priorityQueue();
    }

    @GetMapping("/ward-summary")
    public Map<String, Long> wardSummary() {
        return dashboardService.wardSummary();
    }

    @GetMapping("/status-summary")
    public Map<ComplaintStatus, Long> statusSummary() {
        return dashboardService.statusSummary();
    }
}
