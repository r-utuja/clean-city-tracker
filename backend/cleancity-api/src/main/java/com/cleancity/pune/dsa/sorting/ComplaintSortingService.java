package com.cleancity.pune.dsa.sorting;

import com.cleancity.pune.entity.Complaint;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class ComplaintSortingService {
    public List<Complaint> sort(List<Complaint> complaints, String sortBy) {
        Comparator<Complaint> comparator = switch (sortBy == null ? "createdAt" : sortBy) {
            case "severity" -> Comparator.comparingInt(Complaint::getSeverity).reversed();
            case "supportCount" -> Comparator.comparingInt(Complaint::getSupportCount).reversed();
            case "ward" -> Comparator.comparing(c -> c.getWard().getName());
            case "status" -> Comparator.comparing(c -> c.getStatus().name());
            default -> Comparator.comparing(Complaint::getCreatedAt).reversed();
        };
        return complaints.stream().sorted(comparator).toList();
    }
}
