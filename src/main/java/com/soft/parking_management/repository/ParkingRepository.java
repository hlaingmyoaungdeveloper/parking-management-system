package com.soft.parking_management.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.soft.parking_management.model.ParkingTicket;
import com.soft.parking_management.model.Status;

@Repository
public interface ParkingRepository extends JpaRepository<ParkingTicket, Long>{
    Optional<ParkingTicket> findByQr(String qr); 
    long count();
    long countByStatus(Status status);  
    
    @Query("""
            SELECT COALESCE(SUM(p.parkingFees),0)
            FROM ParkingTicket p
            WHERE p.status = Status.PAID
            """)
    Double getTotalRevenue();
}