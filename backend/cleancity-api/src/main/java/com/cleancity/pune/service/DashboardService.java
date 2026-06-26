package com.cleancity.pune.service;

import com.cleancity.pune.dsa.priority.ComplaintPriorityEngine;
import com.cleancity.pune.dto.response.DashboardComplaintResponse;
import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.enums.ComplaintStatus;
import com.cleancity.pune.repository.ComplaintRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {
    private final ComplaintRepository complaintRepository;
    private final ComplaintPriorityEngine priorityEngine;

    public DashboardService(ComplaintRepository complaintRepository, ComplaintPriorityEngine priorityEngine) {
        this.complaintRepository = complaintRepository;
        this.priorityEngine = priorityEngine;
    }

    public List<DashboardComplaintResponse> priorityQueue() {
        return priorityEngine.rankComplaints(complaintRepository.findAll()).stream()
                .map(node -> DashboardComplaintResponse.from(node.complaint(), node.priorityScore()))
                .toList();
    }

    public Map<String, Long> wardSummary() {
        return complaintRepository.findAll().stream()
                .collect(Collectors.groupingBy(c -> c.getWard().getName(), Collectors.counting()));
    }

    public Map<ComplaintStatus, Long> statusSummary() {
        return complaintRepository.findAll().stream()
                .collect(Collectors.groupingBy(Complaint::getStatus, Collectors.counting()));
    }
}
