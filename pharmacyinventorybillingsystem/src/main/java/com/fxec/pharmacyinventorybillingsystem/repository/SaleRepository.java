package com.fxec.pharmacyinventorybillingsystem.repository;

import com.fxec.pharmacyinventorybillingsystem.entity.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface SaleRepository extends JpaRepository<Sale, Long> {

    List<Sale> findAllByOrderBySaleDateDesc();

    List<Sale> findBySaleDateBetweenOrderBySaleDateDesc(LocalDateTime start, LocalDateTime end);

    // Today's total sales amount
    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM Sale s WHERE s.saleDate BETWEEN :start AND :end")
    double getTotalSalesAmount(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    // Today's bill count
    long countBySaleDateBetween(LocalDateTime start, LocalDateTime end);

    // Daily sales for chart (last N days)
    @Query("SELECT CAST(s.saleDate AS LocalDate), SUM(s.totalAmount) FROM Sale s WHERE s.saleDate BETWEEN :start AND :end GROUP BY CAST(s.saleDate AS LocalDate) ORDER BY CAST(s.saleDate AS LocalDate)")
    List<Object[]> getDailySales(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    // Top selling medicines
    @Query("SELECT si.medicine.name, SUM(si.quantity) FROM SaleItem si WHERE si.sale.saleDate BETWEEN :start AND :end GROUP BY si.medicine.name ORDER BY SUM(si.quantity) DESC")
    List<Object[]> getTopSellingMedicines(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    // Search by invoice number
    List<Sale> findByInvoiceNumberContainingIgnoreCase(String invoiceNumber);
}
