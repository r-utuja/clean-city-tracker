package com.cleancity.pune.dsa.priority;

import java.util.Comparator;

public class ComplaintPriorityComparator implements Comparator<ComplaintPriorityNode> {
    @Override
    public int compare(ComplaintPriorityNode first, ComplaintPriorityNode second) {
        return Long.compare(second.priorityScore(), first.priorityScore());
    }
}
