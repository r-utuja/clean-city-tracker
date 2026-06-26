package com.cleancity.pune.controller;

import com.cleancity.pune.dto.request.SupportComplaintRequest;
import com.cleancity.pune.entity.ComplaintSupport;
import com.cleancity.pune.service.SupportService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints/{complaintId}")
public class SupportController {
    private final SupportService supportService;

    public SupportController(SupportService supportService) {
        this.supportService = supportService;
    }

    @PostMapping("/support")
    public ComplaintSupport support(@PathVariable Long complaintId, @Valid @RequestBody SupportComplaintRequest request) {
        return supportService.support(complaintId, request);
    }

    @GetMapping("/supporters")
    public List<ComplaintSupport> supporters(@PathVariable Long complaintId) {
        return supportService.supporters(complaintId);
    }
}
