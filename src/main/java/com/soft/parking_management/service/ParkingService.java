package com.soft.parking_management.service;


import java.util.List;

import org.springframework.data.domain.Page;

import com.soft.parking_management.dto.request.ParkingTicketRequest;
import com.soft.parking_management.model.Status;
import com.soft.parking_management.dto.request.QrDTo;
import com.soft.parking_management.dto.response.DashboardResponse;
import com.soft.parking_management.dto.response.ParkingTickectResponse;

public interface ParkingService {
    public ParkingTickectResponse getParkingById(Long id);
    public Page<ParkingTickectResponse> getParkings(int page, int size, String q, Status status, String filterDate);
    public ParkingTickectResponse enterParking(ParkingTicketRequest request);

    public ParkingTickectResponse exitParking(QrDTo qr);
    public DashboardResponse getDashboardStats();
}
