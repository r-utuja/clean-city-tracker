package com.cleancity.pune.repository;

import com.cleancity.pune.entity.ComplaintSupport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ComplaintSupportRepository extends JpaRepository<ComplaintSupport, Long> {
    Optional<ComplaintSupport> findByUserIdAndComplaintId(Long userId, Long complaintId);
    List<ComplaintSupport> findByComplaintId(Long complaintId);
}
