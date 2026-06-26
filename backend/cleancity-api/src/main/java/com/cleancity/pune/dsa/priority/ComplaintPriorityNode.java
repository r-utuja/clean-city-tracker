package com.cleancity.pune.dsa.priority;

import com.cleancity.pune.entity.Complaint;

public record ComplaintPriorityNode(Complaint complaint, long priorityScore) {
}
