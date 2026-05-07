package com.soft.parking_management.dto.response;

import lombok.Data;

@Data
public class DashboardResponse {

    private long totalVehicles;

    private long pendingVehicles;

    private long exitedVehicles;

    private double totalRevenue;

}