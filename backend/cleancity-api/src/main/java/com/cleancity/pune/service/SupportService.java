package com.cleancity.pune.service;

import com.cleancity.pune.dto.request.SupportComplaintRequest;
import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.entity.ComplaintSupport;
import com.cleancity.pune.entity.User;
import com.cleancity.pune.exception.DuplicateSupportException;
import com.cleancity.pune.exception.ResourceNotFoundException;
import com.cleancity.pune.repository.ComplaintRepository;
import com.cleancity.pune.repository.ComplaintSupportRepository;
import com.cleancity.pune.repository.UserRepository;
import com.cleancity.pune.dsa.lookup.ComplaintLookupCache;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SupportService {
    private final ComplaintSupportRepository supportRepository;
    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final ComplaintLookupCache lookupCache;

    public SupportService(
            ComplaintSupportRepository supportRepository,
            ComplaintRepository complaintRepository,
            UserRepository userRepository,
            ComplaintLookupCache lookupCache
    ) {
        this.supportRepository = supportRepository;
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
        this.lookupCache = lookupCache;
    }

    public ComplaintSupport support(Long complaintId, SupportComplaintRequest request) {
        User user = userRepository.findById(request.userId())
                .orElseGet(() -> userRepository.findById(1L)
                        .orElseThrow(() -> new ResourceNotFoundException("Default citizen user not found")));

        if (supportRepository.findByUserIdAndComplaintId(user.getId(), complaintId).isPresent()) {
            throw new DuplicateSupportException("Citizen has already supported this complaint");
        }
        Complaint complaint = complaintRepository.findById(complaintId).orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

        ComplaintSupport support = new ComplaintSupport();
        support.setUser(user);
        support.setComplaint(complaint);
        complaint.setSupportCount(complaint.getSupportCount() + 1);
        Complaint saved = complaintRepository.save(complaint);
        lookupCache.put(saved);
        return supportRepository.save(support);
    }

    public List<ComplaintSupport> supporters(Long complaintId) {
        return supportRepository.findByComplaintId(complaintId);
    }
}
