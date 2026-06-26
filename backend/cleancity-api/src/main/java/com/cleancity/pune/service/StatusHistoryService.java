package com.cleancity.pune.service;

import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.entity.StatusHistory;
import com.cleancity.pune.entity.User;
import com.cleancity.pune.enums.ComplaintStatus;
import com.cleancity.pune.repository.StatusHistoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StatusHistoryService {
    private final StatusHistoryRepository statusHistoryRepository;

    public StatusHistoryService(StatusHistoryRepository statusHistoryRepository) {
        this.statusHistoryRepository = statusHistoryRepository;
    }

    public StatusHistory record(Complaint complaint, ComplaintStatus oldStatus, ComplaintStatus newStatus, User changedBy) {
        StatusHistory history = new StatusHistory();
        history.setComplaint(complaint);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);
        history.setChangedBy(changedBy);
        return statusHistoryRepository.save(history);
    }

    public List<StatusHistory> historyForComplaint(Long complaintId) {
        return statusHistoryRepository.findByComplaintIdOrderByChangedAtAsc(complaintId);
    }
}
