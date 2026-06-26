package com.cleancity.pune.controller;

import com.cleancity.pune.entity.Location;
import com.cleancity.pune.exception.ResourceNotFoundException;
import com.cleancity.pune.repository.LocationRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
public class LocationController {
    private final LocationRepository locationRepository;

    public LocationController(LocationRepository locationRepository) {
        this.locationRepository = locationRepository;
    }

    @GetMapping
    public List<Location> all() {
        return locationRepository.findAll();
    }

    @GetMapping("/{locationId}")
    public Location get(@PathVariable Long locationId) {
        return locationRepository.findById(locationId).orElseThrow(() -> new ResourceNotFoundException("Location not found"));
    }
}
