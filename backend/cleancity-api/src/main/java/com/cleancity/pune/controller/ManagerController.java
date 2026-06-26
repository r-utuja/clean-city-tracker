package com.cleancity.pune.controller;

import com.cleancity.pune.entity.Manager;
import com.cleancity.pune.exception.ResourceNotFoundException;
import com.cleancity.pune.repository.ManagerRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/managers")
public class ManagerController {
    private final ManagerRepository managerRepository;

    public ManagerController(ManagerRepository managerRepository) {
        this.managerRepository = managerRepository;
    }

    @GetMapping("/{id}")
    public Manager get(@PathVariable Long id) {
        return managerRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
    }

    @GetMapping("/user/{userId}")
    public Manager getByUserId(@PathVariable Long userId) {
        return managerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Manager not found for user: " + userId));
    }
}
