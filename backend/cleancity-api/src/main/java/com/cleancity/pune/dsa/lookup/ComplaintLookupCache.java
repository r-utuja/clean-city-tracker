package com.cleancity.pune.dsa.lookup;

import com.cleancity.pune.entity.Complaint;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ComplaintLookupCache {
    private final Map<Long, Complaint> complaintsById = new ConcurrentHashMap<>();

    public void rebuild(List<Complaint> complaints) {
        complaintsById.clear();
        for (Complaint complaint : complaints) {
            if (complaint.getId() != null) {
                complaintsById.put(complaint.getId(), complaint);
            }
        }
    }

    public Optional<Complaint> find(Long complaintId) {
        if (complaintId == null) {
            return Optional.empty();
        }
        return Optional.ofNullable(complaintsById.get(complaintId));
    }

    public void put(Complaint complaint) {
        if (complaint != null && complaint.getId() != null) {
            complaintsById.put(complaint.getId(), complaint);
        }
    }
}
