package com.cleancity.pune.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "complaint_support", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "complaint_id"})
})
public class ComplaintSupport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(optional = false)
    @JoinColumn(name = "complaint_id")
    private Complaint complaint;

    private LocalDateTime supportedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Complaint getComplaint() { return complaint; }
    public void setComplaint(Complaint complaint) { this.complaint = complaint; }
    public LocalDateTime getSupportedAt() { return supportedAt; }
    public void setSupportedAt(LocalDateTime supportedAt) { this.supportedAt = supportedAt; }
}
