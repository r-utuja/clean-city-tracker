package com.cleancity.pune.dsa.lookup;

import com.cleancity.pune.entity.Location;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class WardLocationLookup {
    private final Map<Long, List<Location>> locationsByWard = new HashMap<>();

    public void rebuild(List<Location> locations) {
        locationsByWard.clear();
        for (Location location : locations) {
            locationsByWard.computeIfAbsent(location.getWard().getId(), ignored -> new ArrayList<>()).add(location);
        }
    }

    public List<Location> findByWard(Long wardId) {
        return locationsByWard.getOrDefault(wardId, List.of());
    }
}
