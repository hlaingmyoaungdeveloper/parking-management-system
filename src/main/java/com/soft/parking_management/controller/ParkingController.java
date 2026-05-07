package com.soft.parking_management.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.soft.parking_management.dto.request.ParkingTicketRequest;
import com.soft.parking_management.dto.request.QrDTo;
import com.soft.parking_management.dto.response.ApiResponse;
import com.soft.parking_management.dto.response.DashboardResponse;
import com.soft.parking_management.dto.response.ParkingTickectResponse;
import com.soft.parking_management.service.ParkingService;
import com.soft.parking_management.utils.QRGenerator;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/parking")
public class ParkingController {

    private final ParkingService parkingService;

    public ParkingController(ParkingService parkingService) {
        this.parkingService = parkingService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ParkingTickectResponse>>> getAllParkings() {
        List<ParkingTickectResponse> tickets = parkingService.getAllParkings();
        return ResponseEntity.ok(ApiResponse.success(tickets, "Parking tickets fetched successfully"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ParkingTickectResponse>> getParkingById(@PathVariable Long id) {
        try {
            ParkingTickectResponse ticket = parkingService.getParkingById(id);
            return ResponseEntity.ok(ApiResponse.success(ticket, "Parking ticket fetched successfully"));
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(ex.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ParkingTickectResponse>> enterParking(
            @Valid @RequestBody ParkingTicketRequest request) {
        ParkingTickectResponse created = parkingService.enterParking(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(created, "Vehicle entered parking successfully"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ParkingTickectResponse>> updateParking(@PathVariable Long id,
            @Valid @RequestBody ParkingTicketRequest request) {
        try {
            ParkingTickectResponse updated = parkingService.updateParking(id, request);
            return ResponseEntity.ok(ApiResponse.success(updated, "Parking ticket updated successfully"));
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(ex.getMessage()));
        }
    }

    @PutMapping("/exit")
    public ResponseEntity<ApiResponse<ParkingTickectResponse>> exitParking(@Valid @RequestBody QrDTo qr) {
        try {
            ParkingTickectResponse exited = parkingService.exitParking(qr);
            return ResponseEntity.ok(ApiResponse.success(exited, "Vehicle exited parking successfully"));
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(ex.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteParking(@PathVariable Long id) {
        parkingService.deleteParking(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Parking ticket deleted successfully"));
    }

    @GetMapping(value = "/qr/{ticketId}", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> getQRCode(@PathVariable Long ticketId) {

        ParkingTickectResponse ticket = parkingService.getParkingById(ticketId);

        if (ticket.getQr() == null) {
            return ResponseEntity.badRequest().build();
        }

        byte[] qrImage = QRGenerator.generateQRCode(ticket.getQr());

        return ResponseEntity.ok(qrImage);
    }


    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardResponse>> dashboard() {

        return ResponseEntity.ok(
                ApiResponse.success(
                        parkingService.getDashboardStats(),
                        "Dashboard fetched successfully"));
    }
}
