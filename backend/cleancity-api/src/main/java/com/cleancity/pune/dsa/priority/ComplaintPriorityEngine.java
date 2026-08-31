package com.cleancity.pune.dsa.priority;

import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.enums.ComplaintStatus;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.PriorityQueue;

@Component
public class ComplaintPriorityEngine {
    public List<ComplaintPriorityNode> rankComplaints(List<Complaint> complaints) {
        PriorityQueue<ComplaintPriorityNode> queue = new PriorityQueue<>(new ComplaintPriorityComparator());
        for (Complaint complaint : complaints) {
            if (complaint.getStatus() != ComplaintStatus.RESOLVED) {
                queue.offer(new ComplaintPriorityNode(complaint, calculateScore(complaint)));
            }
        }

        List<ComplaintPriorityNode> ranked = new ArrayList<>();
        while (!queue.isEmpty()) {
            ranked.add(queue.poll());
        }
        return ranked;
    }

    public long calculateScore(Complaint complaint) {
        long ageInHours = Duration.between(complaint.getCreatedAt(), LocalDateTime.now()).toHours();
        long statusBoost = complaint.getStatus() == ComplaintStatus.ESCALATED ? 50 : 0;
        long aiBoost = 0;
        if (complaint.getAiSeverity() != null && complaint.getAiConfidence() != null) {
            aiBoost = (long) (complaint.getAiSeverity() * (complaint.getAiConfidence() / 20.0));
        }
        return complaint.getSeverity() * 10L + aiBoost + complaint.getSupportCount() * 3L + ageInHours + statusBoost;
    }
}
