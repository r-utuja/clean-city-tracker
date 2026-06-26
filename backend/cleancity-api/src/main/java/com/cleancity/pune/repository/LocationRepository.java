package com.cleancity.pune.repository;

import com.cleancity.pune.entity.Location;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LocationRepository extends JpaRepository<Location, Long> {
    List<Location> findByWardId(Long wardId);
    Optional<Location> findByGraphNodeKey(String graphNodeKey);
}
