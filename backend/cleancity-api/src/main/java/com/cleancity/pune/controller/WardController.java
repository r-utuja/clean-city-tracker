package com.cleancity.pune.controller;

import com.cleancity.pune.entity.Location;
import com.cleancity.pune.entity.Ward;
import com.cleancity.pune.repository.LocationRepository;
import com.cleancity.pune.repository.WardRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wards")
public class WardController {
    private final WardRepository wardRepository;
    private final LocationRepository locationRepository;

    public WardController(WardRepository wardRepository, LocationRepository locationRepository) {
        this.wardRepository = wardRepository;
        this.locationRepository = locationRepository;
    }

    @GetMapping
    public List<Ward> all() {
        return wardRepository.findAll();
    }

    @GetMapping("/{wardId}/locations")
    public List<Location> locations(@PathVariable Long wardId) {
        return locationRepository.findByWardId(wardId);
    }
}
