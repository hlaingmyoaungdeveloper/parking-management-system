package com.soft.parking_management.service.impl;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.soft.parking_management.dto.request.ParkingTicketRequest;
import com.soft.parking_management.dto.request.QrDTo;
import com.soft.parking_management.dto.response.DashboardResponse;
import com.soft.parking_management.dto.response.ParkingTickectResponse;
import com.soft.parking_management.mapper.ParkingTicketMapper;
import com.soft.parking_management.model.ParkingTicket;
import com.soft.parking_management.model.Status;
import com.soft.parking_management.model.VehicleType;
import com.soft.parking_management.repository.ParkingRepository;
import com.soft.parking_management.service.ParkingService;

@Service
public class ParkingServiceImpl implements ParkingService {

    private static final int TOTAL_CAPACITY = 50;
    private final ParkingRepository parkingRepository;

    public ParkingServiceImpl(ParkingRepository parkingRepository) {
        this.parkingRepository = parkingRepository;
    }

    @Override
    public ParkingTickectResponse getParkingById(Long id) {
        ParkingTicket ticket = parkingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Parking not found"));

        return ParkingTicketMapper.toDTO(ticket);
    }

    @Override
    public List<ParkingTickectResponse> getAllParkings() {
        return parkingRepository.findAll()
                .stream()
                .map(ParkingTicketMapper::toDTO)
                .toList();
    }

    @Override
    public ParkingTickectResponse enterParking(ParkingTicketRequest request) {
        long currentOccupancy = parkingRepository.countByStatus(Status.PENDING);
        if (currentOccupancy >= TOTAL_CAPACITY) {
            throw new RuntimeException("Parking is full. Current capacity: " + currentOccupancy + "/" + TOTAL_CAPACITY);
        }

        ParkingTicket ticket = ParkingTicketMapper.toEntity(request);
        String qr = UUID.randomUUID().toString();
        ticket.setQr(qr);
        ticket.setUsed(false);
        ticket.setStatus(Status.PENDING);
        return ParkingTicketMapper.toDTO(parkingRepository.save(ticket));
    }

    @Override
    public ParkingTickectResponse updateParking(Long id, ParkingTicketRequest request) {
        ParkingTicket ticket = parkingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Parking not found"));
        ticket.setVehicleNumber(request.getVehicleNumber());
        ticket.setVehicleType(request.getVehicleType());
        return ParkingTicketMapper.toDTO(parkingRepository.save(ticket));
    }

    @Override
    public void deleteParking(Long id) {
        parkingRepository.deleteById(id);
    }

    @Override
    public ParkingTickectResponse exitParking(QrDTo qr) {
        ParkingTicket ticket = parkingRepository.findByQr(qr.getQrCode())
                .orElseThrow(() -> new RuntimeException("Parking ticket with QR not found"));

        if (ticket.getStatus() == Status.PAID || ticket.isUsed() == true) {
            throw new RuntimeException("This ticket has already been paid and exited.");
        }
        
        ticket.setExitTime(LocalDateTime.now());


        long minutes = Duration.between(ticket.getEntryTime(), ticket.getExitTime()).toMinutes();
        if (minutes == 0) minutes = 1; // Minimum 1 minute charge

        double ratePerHour = getRateByVehicleType(ticket.getVehicleType());
        double fee = (minutes / 60.0) * ratePerHour;
        
        // Round to 2 decimal places
        fee = Math.round(fee * 100.0) / 100.0;
        
        // Minimum fee of 10.0 if more than 5 minutes
        if (minutes > 5 && fee < 10.0) {
            fee = 0.0;
        }

        ticket.setParkingFees(fee);
        ticket.setStatus(Status.PAID);
        ticket.setUsed(true);
        return ParkingTicketMapper.toDTO(parkingRepository.save(ticket));
    }

    private double getRateByVehicleType(VehicleType type) {
        return switch (type) {
            case BIKE -> 20.0;
            case CAR -> 50.0;
            default -> 50.0;
        };
    }

    @Override
    public DashboardResponse getDashboardStats() {
        DashboardResponse response = new DashboardResponse();
        response.setTotalVehicles(parkingRepository.count());
        response.setPendingVehicles(parkingRepository.countByStatus(Status.PENDING));
        response.setExitedVehicles(parkingRepository.countByStatus(Status.PAID));
        response.setTotalRevenue(parkingRepository.getTotalRevenue());
        response.setTotalCapacity(TOTAL_CAPACITY);
        int availableSpots = (int) (TOTAL_CAPACITY - parkingRepository.countByStatus(Status.PENDING));
        response.setAvailableSpots(availableSpots > 0 ? availableSpots : 0);
        response.setRevenueByVehicleType(parkingRepository.getRevenueByVehicleType());
        
        return response;
    }
}
