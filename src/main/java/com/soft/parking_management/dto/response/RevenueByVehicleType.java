package com.soft.parking_management.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RevenueByVehicleType {
    private String vehicleType;
    private double revenue;
    private long count;
}
