package com.cleancity.pune.repository;

import com.cleancity.pune.entity.Complaint;
import com.cleancity.pune.enums.ComplaintStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByStatus(ComplaintStatus status);
    List<Complaint> findByWardId(Long wardId);
    List<Complaint> findByUserId(Long userId);
}
