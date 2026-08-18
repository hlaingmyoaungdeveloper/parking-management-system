package com.soft.parking_management.service.impl;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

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
    public Page<ParkingTickectResponse> getParkings(int page, int size, String q, Status status, String filterDate) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "entryTime"));
        
        // Handle empty strings as null for the query
        String searchQuery = (q != null && !q.trim().isEmpty()) ? q.trim() : null;
        String dateQuery = (filterDate != null && !filterDate.trim().isEmpty()) ? filterDate.trim() : null;

        Page<ParkingTicket> tickets = parkingRepository.findAllWithFilters(searchQuery, status, dateQuery, pageable);
        return tickets.map(ParkingTicketMapper::toDTO);
    }

    @Override
    public ParkingTickectResponse enterParking(ParkingTicketRequest request) {
        long currentOccupancy = parkingRepository.countByStatus(Status.PENDING);
        if (currentOccupancy >= TOTAL_CAPACITY) {
            throw new RuntimeException("Parking is full. Current capacity: " + currentOccupancy + "/" + TOTAL_CAPACITY);
        }

        if (parkingRepository.existsByVehicleNumberAndStatus(request.getVehicleNumber(), Status.PENDING)) {
            throw new RuntimeException("Vehicle " + request.getVehicleNumber() + " is already parked and hasn't exited yet.");
        }

        ParkingTicket ticket = ParkingTicketMapper.toEntity(request);
        String qr = UUID.randomUUID().toString();
        ticket.setQr(qr);
        ticket.setUsed(false);
        ticket.setStatus(Status.PENDING);
        return ParkingTicketMapper.toDTO(parkingRepository.save(ticket));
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

        double fee = 0.0;
        if (minutes > 30) {
            double ratePerHour = getRateByVehicleType(ticket.getVehicleType());
            long hours = (long) Math.ceil(minutes / 60.0);
            if (hours == 0) hours = 1;
            fee = hours * ratePerHour;
        }

        ticket.setParkingFees(fee);
        ticket.setStatus(Status.PAID);
        ticket.setUsed(true);
        return ParkingTicketMapper.toDTO(parkingRepository.save(ticket));
    }

    private double getRateByVehicleType(VehicleType type) {
        return switch (type) {
            case BIKE -> 300.0;
            case CAR -> 500.0;
            default -> 500.0;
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
