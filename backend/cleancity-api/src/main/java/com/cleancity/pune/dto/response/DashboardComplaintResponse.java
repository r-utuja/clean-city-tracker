package com.cleancity.pune.dto.response;

import com.cleancity.pune.entity.Complaint;

public record DashboardComplaintResponse(ComplaintResponse complaint, long priorityScore) {
    public static DashboardComplaintResponse from(Complaint complaint, long priorityScore) {
        return new DashboardComplaintResponse(ComplaintResponse.from(complaint), priorityScore);
    }
}
