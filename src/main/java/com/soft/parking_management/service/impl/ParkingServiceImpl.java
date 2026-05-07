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
import com.soft.parking_management.repository.ParkingRepository;
import com.soft.parking_management.service.ParkingService;

@Service
public class ParkingServiceImpl implements ParkingService {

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
        ParkingTicket ticket = ParkingTicketMapper.toEntity(request);
        String qr = UUID.randomUUID().toString();
        ticket.setQr(qr);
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
                .orElseThrow(() -> new RuntimeException("Parking not found"));

        if (ticket.getStatus() == Status.PAID) {
            throw new RuntimeException("Parking already paid");
        }
        
        ticket.setExitTime(LocalDateTime.now());

        long minutes = Duration.between(ticket.getEntryTime(), ticket.getExitTime()).toMinutes();

        double fee = 0.0;
        if (minutes <= 30) {
            fee = 0.0;
        } else {
            fee = (minutes - 30) * 0.5;
        }
        ticket.setParkingFees(fee);
        ticket.setStatus(Status.PAID);
        return ParkingTicketMapper.toDTO(parkingRepository.save(ticket));
    }

    @Override
    public DashboardResponse getDashboardStats() {

        DashboardResponse response = new DashboardResponse();

        response.setTotalVehicles(parkingRepository.count());

        response.setPendingVehicles(parkingRepository.countByStatus(Status.PENDING));

        response.setExitedVehicles(parkingRepository.countByStatus(Status.PAID));

        response.setTotalRevenue(parkingRepository.getTotalRevenue());

        return response;
    }
}
