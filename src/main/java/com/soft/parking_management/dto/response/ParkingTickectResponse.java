package com.soft.parking_management.dto.response;

import java.time.LocalDateTime;

import com.soft.parking_management.model.Status;
import com.soft.parking_management.model.VehicleType;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ParkingTickectResponse {
    private Long id;
    private String vehicleNumber;
    private VehicleType vehicleType;
    private LocalDateTime entryTime;
    private LocalDateTime exitTime;
    private Double parkingFees;
    private String qr;
    private Status status;
    private boolean isUsed;
}
