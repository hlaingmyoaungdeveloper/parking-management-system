package com.soft.parking_management.service;


import java.util.List;

import com.soft.parking_management.dto.request.ParkingTicketRequest;
import com.soft.parking_management.dto.request.QrDTo;
import com.soft.parking_management.dto.response.DashboardResponse;
import com.soft.parking_management.dto.response.ParkingTickectResponse;

public interface ParkingService {
    public ParkingTickectResponse getParkingById(Long id);
    public List<ParkingTickectResponse> getAllParkings();
    public ParkingTickectResponse enterParking(ParkingTicketRequest request);
    public ParkingTickectResponse updateParking(Long id,ParkingTicketRequest request);
    public void deleteParking(Long id);
    public ParkingTickectResponse exitParking(QrDTo qr);
    public DashboardResponse getDashboardStats();
}
