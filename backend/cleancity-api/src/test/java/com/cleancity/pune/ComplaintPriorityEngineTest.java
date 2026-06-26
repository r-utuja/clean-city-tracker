package com.cleancity.pune;

import com.cleancity.pune.dsa.priority.ComplaintPriorityEngine;
import com.cleancity.pune.dsa.priority.ComplaintPriorityNode;
import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.enums.ComplaintStatus;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ComplaintPriorityEngineTest {
    private final ComplaintPriorityEngine engine = new ComplaintPriorityEngine();

    @Test
    void ranksHigherSeverityAndSupportFirst() {
        Complaint low = complaint(2, 0, ComplaintStatus.PENDING);
        Complaint high = complaint(5, 3, ComplaintStatus.PENDING);

        List<ComplaintPriorityNode> ranked = engine.rankComplaints(List.of(low, high));

        assertThat(ranked.get(0).complaint()).isSameAs(high);
    }

    @Test
    void skipsResolvedComplaints() {
        Complaint resolved = complaint(5, 10, ComplaintStatus.RESOLVED);

        assertThat(engine.rankComplaints(List.of(resolved))).isEmpty();
    }

    private Complaint complaint(int severity, int supportCount, ComplaintStatus status) {
        Complaint complaint = new Complaint();
        complaint.setSeverity(severity);
        complaint.setSupportCount(supportCount);
        complaint.setStatus(status);
        complaint.setCreatedAt(LocalDateTime.now().minusHours(2));
        return complaint;
    }
}
