package com.soft.parking_management.model;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class ParkingTicket {

    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Vehicle Number is required")
    @Column(unique = true, nullable = false)
    private String vehicleNumber;

    @Enumerated(EnumType.ORDINAL)
    private VehicleType vehicleType;

    @CreationTimestamp
    private LocalDateTime entryTime;

    private LocalDateTime exitTime;

    @Positive(message = "Parking Fees must be positive")
    private Double parkingFees;
    
    @Enumerated(EnumType.ORDINAL)
    private Status status;

    private boolean isUsed;

    private String qr;

}
