package com.soft.parking_management.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.soft.parking_management.dto.response.RevenueByVehicleType;
import com.soft.parking_management.model.ParkingTicket;
import com.soft.parking_management.model.Status;

@Repository
public interface ParkingRepository extends JpaRepository<ParkingTicket, Long> {
    Optional<ParkingTicket> findByQr(String qr);
    boolean existsByVehicleNumberAndStatus(String vehicleNumber, Status status);

    @Query("""
            SELECT p FROM ParkingTicket p 
            WHERE (:q IS NULL OR LOWER(p.vehicleNumber) LIKE LOWER(CONCAT('%', :q, '%'))) 
            AND (:status IS NULL OR p.status = :status) 
            AND (:filterDate IS NULL OR CAST(p.entryTime AS string) LIKE CONCAT(:filterDate, '%'))
            """)
    Page<ParkingTicket> findAllWithFilters(@Param("q") String q, @Param("status") Status status, @Param("filterDate") String filterDate, Pageable pageable);

    long count();

    long countByStatus(Status status);

    @Query("""
            SELECT COALESCE(SUM(p.parkingFees),0)
            FROM ParkingTicket p
            WHERE p.status = Status.PAID
            """)
    Double getTotalRevenue();

    @Query("""
                SELECT new com.soft.parking_management.dto.response.RevenueByVehicleType(
                    Cast(p.vehicleType As String),
                    SUM(p.parkingFees),
                    COUNT(p)
                )
                FROM ParkingTicket p
                WHERE p.status = Status.PAID
                GROUP BY p.vehicleType
            """)
    List<RevenueByVehicleType> getRevenueByVehicleType();
}