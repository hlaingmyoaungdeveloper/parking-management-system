package com.soft.parking_management.dto.response;

import java.util.List;
import lombok.Data;

@Data
public class DashboardResponse {

    private long totalVehicles;

    private long pendingVehicles;

    private long exitedVehicles;

    private double totalRevenue;

    private int totalCapacity;

    private int availableSpots;

    private List<RevenueByVehicleType> revenueByVehicleType;

}