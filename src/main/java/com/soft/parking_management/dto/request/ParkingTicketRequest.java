package com.soft.parking_management.dto.request;
import com.soft.parking_management.model.VehicleType;

import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ParkingTicketRequest {
    @NotBlank(message = "Vehicle Number is required")
    private String vehicleNumber;

    @NotNull(message = "Vehicle type is required")
    @Enumerated(EnumType.ORDINAL)
    private VehicleType vehicleType;
}
