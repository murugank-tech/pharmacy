package com.fxec.pharmacyinventorybillingsystem.repository;

import com.fxec.pharmacyinventorybillingsystem.entity.Purchase;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface PurchaseRepository extends JpaRepository<Purchase, Long> {
    List<Purchase> findByPurchaseDateBetweenOrderByPurchaseDateDesc(LocalDate start, LocalDate end);
    List<Purchase> findAllByOrderByCreatedAtDesc();
    long countByPurchaseDateBetween(LocalDate start, LocalDate end);
}
