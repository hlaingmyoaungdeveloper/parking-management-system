package com.soft.parking_management.mapper;

import java.time.LocalDateTime;

import com.soft.parking_management.dto.request.ParkingTicketRequest;
import com.soft.parking_management.dto.response.ParkingTickectResponse;
import com.soft.parking_management.model.ParkingTicket;
import com.soft.parking_management.model.Status;

public class ParkingTicketMapper {

    public static ParkingTickectResponse toDTO(ParkingTicket parkingTicket) {
        ParkingTickectResponse response = new ParkingTickectResponse();
        response.setId(parkingTicket.getId());
        response.setVehicleNumber(parkingTicket.getVehicleNumber());
        response.setVehicleType(parkingTicket.getVehicleType());
        response.setEntryTime(parkingTicket.getEntryTime());
        response.setExitTime(parkingTicket.getExitTime());
        response.setParkingFees(parkingTicket.getParkingFees());
        response.setQr(parkingTicket.getQr());
        response.setUsed(parkingTicket.isUsed());
        response.setStatus(parkingTicket.getStatus());
        return response;
    }

    public static ParkingTicket toEntity(ParkingTicketRequest request) {
        ParkingTicket entity = new ParkingTicket();
        entity.setVehicleNumber(request.getVehicleNumber());
        entity.setVehicleType(request.getVehicleType());
        entity.setStatus(Status.PENDING);
        entity.setEntryTime(LocalDateTime.now());
        entity.setUsed(false);
        return entity;
    }
}
